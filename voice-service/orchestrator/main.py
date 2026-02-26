"""
Voice Orchestrator Service

Coordinates between Asterisk, Deepgram STT, TTS, and AI for voice conversations.
"""
import os
import json
import asyncio
import logging
from typing import Optional, Dict, Any, List
from datetime import datetime
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
import aiohttp
import redis
import asyncpg
from openai import AsyncOpenAI

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Voice Orchestrator",
    description="Orchestrates voice AI conversations",
    version="1.0.0"
)

# Configuration
DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/dependify")
REDIS_URL = os.environ.get("REDIS_URL", "redis://localhost:6379")
DEEPGRAM_URL = os.environ.get("DEEPGRAM_URL", "http://localhost:8002")
TTS_URL = os.environ.get("TTS_URL", "http://localhost:8003")
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY")
ASTERISK_HOST = os.environ.get("ASTERISK_HOST", "localhost")
ASTERISK_PORT = int(os.environ.get("ASTERISK_PORT", 5038))
ASTERISK_USER = os.environ.get("ASTERISK_USER", "admin")
ASTERISK_SECRET = os.environ.get("ASTERISK_SECRET", "amp111")

# Initialize clients
redis_client = redis.from_url(REDIS_URL) if REDIS_URL else None
openai_client = AsyncOpenAI(api_key=OPENAI_API_KEY)
db_pool = None


@app.on_event("startup")
async def startup():
    """Initialize connections"""
    global db_pool
    db_pool = await asyncpg.create_pool(DATABASE_URL)


@app.on_event("shutdown")
async def shutdown():
    """Cleanup connections"""
    if db_pool:
        await db_pool.close()


class ConversationStartRequest(BaseModel):
    call_id: str
    caller_id: str
    purpose: str
    convert_id: Optional[str] = None


class ConversationResponse(BaseModel):
    response: str
    done: bool
    sentiment: str
    action: Optional[str] = None


class CallInitiateRequest(BaseModel):
    convert_id: str
    phone: str
    purpose: str
    script_id: Optional[str] = None


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "voice-orchestrator",
        "redis": redis_client is not None,
        "database": db_pool is not None
    }


@app.post("/conversation/start")
async def start_conversation(request: ConversationStartRequest):
    """Start a new voice conversation"""
    logger.info(f"Starting conversation: {request.call_id} for {request.purpose}")
    
    # Get convert info if available
    convert_info = None
    if request.convert_id:
        async with db_pool.acquire() as conn:
            convert = await conn.fetchrow(
                "SELECT * FROM converts WHERE id = $1",
                request.convert_id
            )
            if convert:
                convert_info = dict(convert)
    
    # Store conversation state
    if redis_client:
        redis_client.setex(
            f"conversation:{request.call_id}",
            3600,  # 1 hour
            json.dumps({
                "call_id": request.call_id,
                "caller_id": request.caller_id,
                "purpose": request.purpose,
                "convert_id": request.convert_id,
                "convert_info": convert_info,
                "start_time": datetime.utcnow().isoformat(),
                "turns": []
            })
        )
    
    # Generate greeting based on purpose
    greeting = await generate_greeting(request.purpose, convert_info)
    
    return {"greeting": greeting, "call_id": request.call_id}


@app.post("/conversation/respond")
async def respond_to_conversation(
    call_id: str,
    user_input: str,
    is_final: bool = True
):
    """Generate AI response to user input"""
    logger.info(f"Processing response for {call_id}: {user_input[:50]}...")
    
    # Get conversation state
    conv_state = None
    if redis_client:
        state_json = redis_client.get(f"conversation:{call_id}")
        if state_json:
            conv_state = json.loads(state_json)
    
    if not conv_state:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    # Analyze sentiment
    sentiment_result = await analyze_sentiment(user_input)
    sentiment = sentiment_result["sentiment"]
    
    # Check for distress
    if sentiment == "distressed":
        await trigger_distress_alert(call_id, user_input, conv_state)
    
    # Generate AI response
    response = await generate_ai_response(
        user_input=user_input,
        conversation_state=conv_state,
        sentiment=sentiment
    )
    
    # Update conversation state
    if redis_client and conv_state:
        conv_state["turns"].append({
            "speaker": "user",
            "text": user_input,
            "sentiment": sentiment,
            "timestamp": datetime.utcnow().isoformat()
        })
        conv_state["turns"].append({
            "speaker": "ai",
            "text": response["response"],
            "timestamp": datetime.utcnow().isoformat()
        })
        
        redis_client.setex(
            f"conversation:{call_id}",
            3600,
            json.dumps(conv_state)
        )
    
    return ConversationResponse(
        response=response["response"],
        done=response.get("done", False),
        sentiment=sentiment,
        action=response.get("action")
    )


@app.post("/conversation/end")
async def end_conversation(call_id: str):
    """End conversation and store transcript"""
    logger.info(f"Ending conversation: {call_id}")
    
    if redis_client:
        state_json = redis_client.get(f"conversation:{call_id}")
        if state_json:
            conv_state = json.loads(state_json)
            
            # Store in database
            async with db_pool.acquire() as conn:
                await conn.execute("""
                    INSERT INTO call_schedules (
                        convert_id, scheduled_at, purpose, script_id, 
                        status, completed_at, notes
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
                """,
                    conv_state.get("convert_id"),
                    conv_state["start_time"],
                    conv_state["purpose"],
                    None,
                    "completed",
                    datetime.utcnow(),
                    json.dumps(conv_state["turns"])
                )
            
            # Remove from Redis
            redis_client.delete(f"conversation:{call_id}")
    
    return {"status": "ended", "call_id": call_id}


@app.post("/call/initiate")
async def initiate_call(request: CallInitiateRequest):
    """Initiate an outbound call"""
    logger.info(f"Initiating call to {request.phone}")
    
    # Get convert info
    async with db_pool.acquire() as conn:
        convert = await conn.fetchrow(
            "SELECT * FROM converts WHERE id = $1",
            request.convert_id
        )
        
        if not convert:
            raise HTTPException(status_code=404, detail="Convert not found")
        
        # Create call schedule
        schedule_id = await conn.fetchval("""
            INSERT INTO call_schedules (
                convert_id, scheduled_at, purpose, script_id, status
            ) VALUES ($1, NOW(), $2, $3, 'in_progress')
            RETURNING id
        """,
            request.convert_id,
            request.purpose,
            request.script_id
        )
    
    # Initiate call via Asterisk Manager Interface
    call_initiated = await initiate_asterisk_call(
        phone=request.phone,
        call_id=schedule_id,
        purpose=request.purpose
    )
    
    return {
        "call_id": schedule_id,
        "status": "initiated" if call_initiated else "failed",
        "phone": request.phone
    }


@app.post("/alert/distress")
async def distress_alert(call_id: str, transcript: str):
    """Handle distress alert"""
    logger.warning(f"DISTRESS ALERT for call {call_id}: {transcript}")
    
    # Create alert in database
    async with db_pool.acquire() as conn:
        await conn.execute("""
            INSERT INTO alerts (convert_id, type, severity, status, message, created_at)
            SELECT convert_id, 'distress', 'critical', 'active', $2, NOW()
            FROM call_schedules WHERE id = $1
        """, call_id, transcript)
    
    # Send notifications
    await send_distress_notifications(call_id, transcript)
    
    return {"status": "alert_created", "call_id": call_id}


async def generate_greeting(purpose: str, convert_info: Optional[Dict] = None) -> str:
    """Generate personalized greeting"""
    name = convert_info.get("first_name", "friend") if convert_info else "friend"
    
    greetings = {
        "welcome": f"Hello {name}! This is Grace from The Living Word Church. We're so glad you visited us today. I wanted to personally reach out and welcome you to our church family.",
        "followup": f"Hello {name}, this is Grace from The Living Word Church. We missed you at our last service and wanted to check in on you. How are you doing?",
        "class_invitation": f"Hello {name}! This is Grace calling from The Living Word Church. We're excited to invite you to our upcoming Foundation Class.",
        "milestone": f"Praise God, {name}! This is Grace from The Living Word Church. We heard about your decision to follow Christ and we're so excited for you!",
        "reengagement": f"Hello {name}, this is Grace from The Living Word Church. It's been a while since we've seen you, and we wanted to reach out and see how you're doing.",
    }
    
    return greetings.get(purpose, f"Hello {name}, this is Grace from The Living Word Church. How are you doing today?")


async def generate_ai_response(
    user_input: str,
    conversation_state: Dict,
    sentiment: str
) -> Dict[str, Any]:
    """Generate AI response using GPT-4"""
    
    # Build context
    context = f"""
    You are Grace, a warm and caring AI assistant from The Living Word Church in Nigeria.
    You're having a phone conversation with a church member.
    
    Purpose: {conversation_state.get('purpose', 'general follow-up')}
    Sentiment detected: {sentiment}
    
    Previous conversation:
    """
    
    for turn in conversation_state.get("turns", [])[-6:]:  # Last 3 turns
        speaker = "AI" if turn["speaker"] == "ai" else "Member"
        context += f"\n{speaker}: {turn['text']}"
    
    context += f"\n\nMember: {user_input}\n\nRespond naturally and warmly. Keep responses concise for phone conversation. If the person seems distressed, express concern and offer to connect them with a pastor. End the call naturally if they say goodbye."
    
    try:
        response = await openai_client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": context},
                {"role": "user", "content": user_input}
            ],
            max_tokens=150,
            temperature=0.7
        )
        
        ai_response = response.choices[0].message.content
        
        # Check if conversation should end
        done = any(word in user_input.lower() for word in ['goodbye', 'bye', 'end call', 'talk later'])
        
        return {
            "response": ai_response,
            "done": done,
            "action": "end_call" if done else None
        }
        
    except Exception as e:
        logger.error(f"AI response generation failed: {e}")
        return {
            "response": "I apologize, I'm having some difficulty right now. Let me connect you with someone who can help.",
            "done": False,
            "action": "transfer"
        }


async def analyze_sentiment(text: str) -> Dict[str, Any]:
    """Analyze sentiment of text"""
    try:
        async with aiohttp.ClientSession() as session:
            async with session.post(
                f"{DEEPGRAM_URL}/analyze_sentiment",
                json={"transcript": text}
            ) as response:
                if response.ok:
                    return await response.json()
    except:
        pass
    
    # Fallback to basic sentiment
    distress_words = ['help', 'emergency', 'crisis', 'hopeless', 'suicide', 'abuse']
    negative_words = ['sad', 'angry', 'frustrated', 'disappointed', 'problem']
    positive_words = ['thank', 'grateful', 'blessed', 'happy', 'love', 'excited']
    
    lower_text = text.lower()
    
    if any(word in lower_text for word in distress_words):
        return {"sentiment": "distressed", "urgency": "high"}
    elif any(word in lower_text for word in negative_words):
        return {"sentiment": "negative", "urgency": "medium"}
    elif any(word in lower_text for word in positive_words):
        return {"sentiment": "positive", "urgency": "low"}
    
    return {"sentiment": "neutral", "urgency": "low"}


async def initiate_asterisk_call(phone: str, call_id: str, purpose: str) -> bool:
    """Initiate call through Asterisk Manager Interface"""
    # In production, this would use AMI to originate a call
    # For now, return True to simulate success
    logger.info(f"Would initiate Asterisk call to {phone} for {call_id}")
    return True


async def send_distress_notifications(call_id: str, transcript: str):
    """Send notifications for distress alerts"""
    # In production, send SMS/push notifications
    logger.warning(f"Sending distress notifications for {call_id}")
    # Would integrate with notification service
    pass


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8004)
