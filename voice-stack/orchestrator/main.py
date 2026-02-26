"""
Voice Call Orchestrator

Main orchestration service that ties together:
- Asterisk AGI interface
- Deepgram STT
- Chatterbox TTS
- GPT-4o Conversation Engine
- CRM integration
"""
import os
import asyncio
import json
import logging
from typing import Optional, Dict, List
from datetime import datetime
from dataclasses import dataclass, field

import aiohttp
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from .conversation_engine import ConversationEngine, ConversationContext, PASTORAL_PLAYBOOKS

logger = logging.getLogger(__name__)


@dataclass
class ActiveCall:
    """Represents an active voice call"""
    call_id: str
    convert_id: str
    phone_number: str
    started_at: datetime
    status: str
    transcript: List[Dict] = field(default_factory=list)
    sentiment_events: List[Dict] = field(default_factory=list)
    escalated: bool = False


class CallOrchestrator:
    """
    Main orchestrator for voice AI calls.
    
    Manages the full lifecycle of a call:
    1. Receives call from Asterisk
    2. Connects to STT service
    3. Routes transcriptions to conversation engine
    4. Sends responses to TTS service
    5. Handles call termination
    """
    
    def __init__(
        self,
        openai_api_key: str,
        stt_service_url: str = "ws://deepgram-stt:8001",
        tts_service_url: str = "http://tts-server:8002",
        crm_api_url: str = "http://api:3000/api"
    ):
        self.conversation_engine = ConversationEngine(openai_api_key)
        self.stt_url = stt_service_url
        self.tts_url = tts_service_url
        self.crm_url = crm_api_url
        
        self.active_calls: Dict[str, ActiveCall] = {}
    
    async def initiate_call(
        self,
        convert_id: str,
        phone_number: str,
        playbook_name: str = "welcome"
    ) -> str:
        """
        Initiate a new outbound call.
        
        In production, this would:
        1. Create call record in CRM
        2. Send originate command to Asterisk
        3. Set up the call session
        """
        call_id = f"call_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{convert_id}"
        
        # Get convert context from CRM
        context = await self._get_convert_context(convert_id)
        
        # Create call record
        call = ActiveCall(
            call_id=call_id,
            convert_id=convert_id,
            phone_number=phone_number,
            started_at=datetime.now(),
            status="initiating"
        )
        self.active_calls[call_id] = call
        
        # In production, would send AMI command to Asterisk:
        # await self._originate_call(phone_number, call_id)
        
        logger.info(f"Initiated call {call_id} to {phone_number}")
        return call_id
    
    async def handle_incoming_call(
        self,
        phone_number: str,
        call_id: str
    ) -> str:
        """
        Handle an incoming call from Asterisk.
        
        Args:
            phone_number: Caller's phone number
            call_id: Unique call identifier from Asterisk
            
        Returns:
            Opening greeting for the call
        """
        logger.info(f"Incoming call from {phone_number}, ID: {call_id}")
        
        # Look up convert by phone number
        convert_id = await self._lookup_convert_by_phone(phone_number)
        
        if not convert_id:
            # Unknown caller - generic greeting
            return "Hello! Thank you for calling The Living Word Church. How may I help you today?"
        
        # Get convert context
        context = await self._get_convert_context(convert_id)
        
        # Determine appropriate playbook
        playbook = await self._determine_playbook(context)
        
        # Start conversation
        greeting = await self.conversation_engine.start_conversation(context, playbook)
        
        # Record call
        call = ActiveCall(
            call_id=call_id,
            convert_id=convert_id,
            phone_number=phone_number,
            started_at=datetime.now(),
            status="connected"
        )
        self.active_calls[call_id] = call
        
        return greeting
    
    async def process_speech(
        self,
        call_id: str,
        text: str,
        is_final: bool = True
    ) -> Optional[str]:
        """
        Process transcribed speech and generate response.
        
        Args:
            call_id: Active call ID
            text: Transcribed text from STT
            is_final: Whether this is final transcription
            
        Returns:
            Response text (if any) to speak
        """
        call = self.active_calls.get(call_id)
        if not call:
            logger.warning(f"Unknown call ID: {call_id}")
            return None
        
        if not is_final:
            # Don't respond to interim transcriptions
            return None
        
        # Record in transcript
        call.transcript.append({
            "speaker": "user",
            "text": text,
            "timestamp": datetime.now().isoformat()
        })
        
        # Get context
        context = await self._get_convert_context(call.convert_id)
        
        # Build conversation history
        history = []
        for entry in call.transcript[:-1]:  # All but current
            if entry["speaker"] == "user":
                history.append({"user": entry["text"], "assistant": ""})
            else:
                if history:
                    history[-1]["assistant"] = entry["text"]
        
        # Process response
        response = await self.conversation_engine.process_response(
            text, context, history
        )
        
        # Check for escalation
        sentiment = await self.conversation_engine.detect_sentiment(text)
        call.sentiment_events.append({
            "timestamp": datetime.now().isoformat(),
            "sentiment": sentiment
        })
        
        if sentiment.get("urgency") in ["high", "critical"]:
            call.escalated = True
            logger.warning(f"Call {call_id} escalated due to: {text}")
        
        # Record response
        call.transcript.append({
            "speaker": "ai",
            "text": response,
            "timestamp": datetime.now().isoformat()
        })
        
        return response
    
    async def end_call(self, call_id: str) -> Dict:
        """
        End a call and generate summary.
        
        Returns call summary with transcript and insights.
        """
        call = self.active_calls.get(call_id)
        if not call:
            return {"error": "Unknown call ID"}
        
        call.status = "ended"
        
        # Generate closing if still connected
        if not call.escalated:
            context = await self._get_convert_context(call.convert_id)
            history = []
            for i in range(0, len(call.transcript) - 1, 2):
                if i + 1 < len(call.transcript):
                    history.append({
                        "user": call.transcript[i]["text"],
                        "assistant": call.transcript[i + 1]["text"]
                    })
            
            closing = await self.conversation_engine.generate_closing(context, history)
            call.transcript.append({
                "speaker": "ai",
                "text": closing,
                "timestamp": datetime.now().isoformat()
            })
        
        # Generate summary
        summary = await self._generate_call_summary(call)
        
        # Save to CRM
        await self._save_call_record(call, summary)
        
        # Remove from active
        del self.active_calls[call_id]
        
        return {
            "call_id": call_id,
            "duration_seconds": (datetime.now() - call.started_at).total_seconds(),
            "transcript": call.transcript,
            "summary": summary,
            "escalated": call.escalated
        }
    
    async def _get_convert_context(self, convert_id: str) -> ConversationContext:
        """Get convert context from CRM API"""
        # In production, this would call the CRM API
        # For now, return mock data
        return ConversationContext(
            convert_id=convert_id,
            convert_name="Emmanuel",
            convert_phone="+2348012345678",
            convert_stage="In Follow-Up",
            health_score=72,
            last_contact_days=3,
            source="Sunday Service",
            notes="Interested in foundation class"
        )
    
    async def _lookup_convert_by_phone(self, phone: str) -> Optional[str]:
        """Look up convert ID by phone number"""
        # Would call CRM API
        return "convert_123"
    
    async def _determine_playbook(self, context: ConversationContext) -> str:
        """Determine which playbook to use"""
        if context.convert_stage == "New":
            return "welcome"
        elif context.last_contact_days > 7:
            return "follow_up"
        elif "baptism" in context.notes.lower():
            return "milestone"
        return "follow_up"
    
    async def _generate_call_summary(self, call: ActiveCall) -> Dict:
        """Generate AI summary of the call"""
        transcript_text = "\n".join(
            f"{t['speaker']}: {t['text']}"
            for t in call.transcript
        )
        
        # Would use GPT to generate summary
        return {
            "outcome": "positive" if not call.escalated else "escalated",
            "key_topics": ["service invitation", "prayer request"],
            "action_items": ["Schedule follow-up visit"] if call.escalated else [],
            "sentiment_trend": "improving"
        }
    
    async def _save_call_record(self, call: ActiveCall, summary: Dict):
        """Save call record to CRM"""
        # Would call CRM API
        logger.info(f"Saving call record for {call.call_id}")
    
    async def _originate_call(self, phone: str, call_id: str):
        """Send originate command to Asterisk via AMI"""
        # Would use Asterisk Manager Interface
        pass


# FastAPI App
app = FastAPI(
    title="Voice AI Orchestrator",
    description="Orchestrates voice AI calls for Dependify CRM",
    version="1.0.0"
)

orchestrator = CallOrchestrator(
    openai_api_key=os.getenv("OPENAI_API_KEY", "")
)


class InitiateCallRequest(BaseModel):
    convert_id: str
    phone_number: str
    playbook: str = "welcome"


class ProcessSpeechRequest(BaseModel):
    call_id: str
    text: str
    is_final: bool = True


@app.post("/calls/initiate")
async def initiate_call(request: InitiateCallRequest):
    """Initiate an outbound call"""
    call_id = await orchestrator.initiate_call(
        request.convert_id,
        request.phone_number,
        request.playbook
    )
    return {"call_id": call_id, "status": "initiated"}


@app.post("/calls/incoming")
async def handle_incoming(phone: str, call_id: str):
    """Handle incoming call from Asterisk"""
    greeting = await orchestrator.handle_incoming_call(phone, call_id)
    return {"greeting": greeting}


@app.post("/calls/speech")
async def process_speech(request: ProcessSpeechRequest):
    """Process transcribed speech"""
    response = await orchestrator.process_speech(
        request.call_id,
        request.text,
        request.is_final
    )
    return {"response": response}


@app.post("/calls/{call_id}/end")
async def end_call(call_id: str):
    """End a call"""
    result = await orchestrator.end_call(call_id)
    return result


@app.get("/calls/active")
async def list_active_calls():
    """List all active calls"""
    return {
        "calls": [
            {
                "call_id": call.call_id,
                "convert_id": call.convert_id,
                "phone": call.phone_number,
                "status": call.status,
                "duration": (datetime.now() - call.started_at).total_seconds()
            }
            for call in orchestrator.active_calls.values()
        ]
    }


@app.get("/health")
async def health_check():
    """Health check"""
    return {
        "status": "healthy",
        "active_calls": len(orchestrator.active_calls)
    }


# WebSocket endpoint for real-time audio processing
@app.websocket("/ws/call/{call_id}")
async def call_websocket(websocket: WebSocket, call_id: str):
    """
    WebSocket endpoint for real-time call processing.
    
    Receives audio chunks, sends transcriptions and responses.
    """
    await websocket.accept()
    logger.info(f"WebSocket connected for call {call_id}")
    
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message["type"] == "transcription":
                # Process transcribed text
                response = await orchestrator.process_speech(
                    call_id,
                    message["text"],
                    message.get("is_final", True)
                )
                
                if response:
                    await websocket.send_json({
                        "type": "response",
                        "text": response
                    })
            
            elif message["type"] == "audio":
                # Would forward audio to STT service
                pass
            
            elif message["type"] == "end":
                # End call
                result = await orchestrator.end_call(call_id)
                await websocket.send_json({
                    "type": "call_ended",
                    "summary": result
                })
                break
    
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected for call {call_id}")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        await websocket.close()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)
