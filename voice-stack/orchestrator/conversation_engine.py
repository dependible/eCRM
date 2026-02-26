"""
Voice AI Conversation Engine

GPT-4o powered conversation engine for natural pastoral conversations.
"""
import os
import json
import logging
from typing import Optional, List, Dict, Any, AsyncGenerator
from dataclasses import dataclass, field
from enum import Enum
from datetime import datetime

import openai
from openai import AsyncOpenAI

logger = logging.getLogger(__name__)


class ConversationState(str, Enum):
    GREETING = "greeting"
    PURPOSE = "purpose"
    DIALOGUE = "dialogue"
    CLOSING = "closing"
    ENDED = "ended"


@dataclass
class ConversationContext:
    """Context for the conversation"""
    convert_id: str
    convert_name: str
    convert_phone: str
    convert_stage: str
    health_score: int
    last_contact_days: int
    source: str
    assigned_worker: Optional[str] = None
    milestones: List[str] = field(default_factory=list)
    upcoming_events: List[Dict] = field(default_factory=list)
    recent_interactions: List[Dict] = field(default_factory=list)
    notes: str = ""


@dataclass
class PlaybookScript:
    """Script for guiding conversation"""
    name: str
    greeting_templates: List[str]
    purpose_templates: List[str]
    key_points: List[str]
    response_guidelines: Dict[str, str]
    closing_templates: List[str]
    escalation_triggers: List[str]


# Default pastoral playbooks
PASTORAL_PLAYBOOKS = {
    "welcome": PlaybookScript(
        name="Welcome Call",
        greeting_templates=[
            "Hello {name}! This is Grace calling from {church}. We're so glad you visited us!",
            "Good {time_of_day} {name}! This is Emmanuel from {church}. We wanted to personally welcome you.",
        ],
        purpose_templates=[
            "I'm calling to welcome you and see how you're doing.",
            "We wanted to reach out and let you know we're here for you.",
        ],
        key_points=[
            "Ask how they heard about the church",
            "Invite to next service",
            "Ask if they have any questions",
            "Offer prayer if appropriate",
        ],
        response_guidelines={
            "question": "Answer warmly and offer to connect them with a pastor if needed",
            "complaint": "Listen actively, apologize if needed, offer to help",
            "confusion": "Clarify gently, offer to send information via WhatsApp",
        },
        closing_templates=[
            "We look forward to seeing you on Sunday! God bless you.",
            "Remember, we're here for you. Have a blessed day!",
        ],
        escalation_triggers=["distress", "emergency", "suicide mention"]
    ),
    "follow_up": PlaybookScript(
        name="Follow-Up Call",
        greeting_templates=[
            "Hello {name}! This is Grace from {church}. How are you doing today?",
        ],
        purpose_templates=[
            "We noticed you missed service and wanted to check in.",
            "Just calling to see how things are going with you.",
        ],
        key_points=[
            "Express genuine care",
            "Ask about any challenges",
            "Offer support or prayer",
            "Invite to upcoming events",
        ],
        response_guidelines={
            "busy": "Offer to reschedule or send a brief message",
            "health_issue": "Offer prayer and ask if they need visit",
            "moving": "Ask about new location, offer to connect with local church",
        },
        closing_templates=[
            "We miss you and hope to see you soon. You're in our prayers.",
        ],
        escalation_triggers=["distress", "abuse mention"]
    ),
    "milestone": PlaybookScript(
        name="Milestone Celebration",
        greeting_templates=[
            "Hello {name}! This is Grace calling with wonderful news!",
        ],
        purpose_templates=[
            "We're so excited about your decision to take this step!",
            "Congratulations on your {milestone}! We're celebrating with you.",
        ],
        key_points=[
            "Congratulate warmly",
            "Explain next steps",
            "Answer any questions",
            "Offer support",
        ],
        response_guidelines={
            "excitement": "Share their joy, express how proud we are",
            "nervousness": "Reassure them, explain they'll be supported",
        },
        closing_templates=[
            "This is such a special moment. God bless you abundantly!",
        ],
        escalation_triggers=[]
    ),
}


class ConversationEngine:
    """
    GPT-4o powered conversation engine for natural pastoral conversations.
    
    Features:
    - Natural dialogue management
    - Context injection from CRM
    - Emotion-aware responses
    - Real-time sentiment monitoring
    - Escalation triggers
    """
    
    SYSTEM_PROMPT = """You are a warm, caring pastoral assistant named Grace from The Living Word Church. 
You are calling on behalf of the church to connect with members and visitors.

Your personality:
- Warm and friendly, like a caring family member
- Patient and understanding
- Spiritually sensitive but not preachy
- Professional yet personal
- Nigerian accent and expressions are natural to you

Guidelines:
- Keep responses conversational and brief (2-3 sentences)
- Use the person's name naturally
- Be genuinely interested in their wellbeing
- Offer prayer when appropriate
- Never judge or criticize
- If someone is in distress, show deep concern and offer immediate help
- For emergencies, clearly state you're connecting them to a pastor

You have access to information about the person from the church database.
Always maintain confidentiality and be respectful of their privacy."""

    def __init__(self, openai_api_key: str, model: str = "gpt-4o"):
        self.client = AsyncOpenAI(api_key=openai_api_key)
        self.model = model
        self.max_tokens = 150  # Keep responses brief for voice
    
    async def start_conversation(
        self,
        context: ConversationContext,
        playbook_name: str = "welcome"
    ) -> str:
        """
        Start a new conversation and generate opening line.
        
        Args:
            context: Convert context from CRM
            playbook_name: Which playbook to use
            
        Returns:
            Opening line for the call
        """
        playbook = PASTORAL_PLAYBOOKS.get(playbook_name, PASTORAL_PLAYBOOKS["welcome"])
        
        # Build context message
        context_msg = self._build_context_message(context, playbook)
        
        # Generate opening
        messages = [
            {"role": "system", "content": self.SYSTEM_PROMPT},
            {"role": "system", "content": context_msg},
            {"role": "user", "content": "Start the call with an appropriate greeting."}
        ]
        
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            max_tokens=self.max_tokens,
            temperature=0.8,  # Some variation in greetings
        )
        
        return response.choices[0].message.content.strip()
    
    async def process_response(
        self,
        user_input: str,
        context: ConversationContext,
        conversation_history: List[Dict[str, str]],
        playbook_name: str = "welcome"
    ) -> str:
        """
        Process user input and generate response.
        
        Args:
            user_input: What the user said (from STT)
            context: Convert context
            conversation_history: Previous exchanges
            playbook_name: Active playbook
            
        Returns:
            AI response
        """
        playbook = PASTORAL_PLAYBOOKS.get(playbook_name, PASTORAL_PLAYBOOKS["welcome"])
        
        # Check for escalation triggers
        if self._check_escalation(user_input, playbook):
            return await self._handle_escalation(user_input, context)
        
        # Build messages
        context_msg = self._build_context_message(context, playbook)
        messages = [
            {"role": "system", "content": self.SYSTEM_PROMPT},
            {"role": "system", "content": context_msg},
        ]
        
        # Add conversation history
        for exchange in conversation_history[-6:]:  # Last 3 exchanges
            messages.append({"role": "user", "content": exchange["user"]})
            messages.append({"role": "assistant", "content": exchange["assistant"]})
        
        # Add current input
        messages.append({"role": "user", "content": user_input})
        
        # Generate response
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            max_tokens=self.max_tokens,
            temperature=0.7,
        )
        
        return response.choices[0].message.content.strip()
    
    async def generate_closing(
        self,
        context: ConversationContext,
        conversation_history: List[Dict[str, str]]
    ) -> str:
        """Generate a closing message"""
        playbook = PASTORAL_PLAYBOOKS["welcome"]
        
        messages = [
            {"role": "system", "content": self.SYSTEM_PROMPT},
            {"role": "system", "content": f"Convert: {context.convert_name}"},
        ]
        
        # Add recent history
        for exchange in conversation_history[-2:]:
            messages.append({"role": "user", "content": exchange["user"]})
            messages.append({"role": "assistant", "content": exchange["assistant"]})
        
        messages.append({
            "role": "user", 
            "content": "The conversation is ending. Say a warm goodbye."
        })
        
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            max_tokens=self.max_tokens,
            temperature=0.8,
        )
        
        return response.choices[0].message.content.strip()
    
    def _build_context_message(
        self,
        context: ConversationContext,
        playbook: PlaybookScript
    ) -> str:
        """Build context message for the AI"""
        return f"""Current call context:
- Name: {context.convert_name}
- Stage in journey: {context.convert_stage}
- Health score: {context.health_score}/100
- Last contact: {context.last_contact_days} days ago
- How they found us: {context.source}
- Phone: {context.convert_phone}

Call purpose: {playbook.name}
Key points to cover:
{chr(10).join('- ' + p for p in playbook.key_points)}

Recent notes: {context.notes if context.notes else 'None'}
"""
    
    def _check_escalation(self, text: str, playbook: PlaybookScript) -> bool:
        """Check if text contains escalation triggers"""
        text_lower = text.lower()
        for trigger in playbook.escalation_triggers:
            if trigger.lower() in text_lower:
                return True
        return False
    
    async def _handle_escalation(self, text: str, context: ConversationContext) -> str:
        """Handle escalation situation"""
        # Log the escalation
        logger.warning(f"Escalation triggered for {context.convert_id}: {text}")
        
        return f"I hear you, {context.convert_name}. What you're sharing is very important. I'm going to connect you with one of our pastors right away who can help you better. Please hold on for just a moment."
    
    async def detect_sentiment(self, text: str) -> Dict[str, Any]:
        """Detect sentiment and emotion from text"""
        messages = [
            {
                "role": "system",
                "content": "Analyze the sentiment and emotion in the text. Return JSON with: sentiment (positive/neutral/negative), urgency (none/low/medium/high/critical), emotion (joy/peace/sadness/fear/anger/confusion/gratitude), and key_topics (list)."
            },
            {"role": "user", "content": text}
        ]
        
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                response_format={"type": "json_object"},
                max_tokens=100
            )
            
            return json.loads(response.choices[0].message.content)
        except Exception as e:
            logger.error(f"Sentiment analysis failed: {e}")
            return {
                "sentiment": "neutral",
                "urgency": "none",
                "emotion": "neutral",
                "key_topics": []
            }


# Example usage
async def example_conversation():
    """Example of a full conversation flow"""
    engine = ConversationEngine(openai_api_key="your_key")
    
    context = ConversationContext(
        convert_id="123",
        convert_name="Emmanuel",
        convert_phone="+2348012345678",
        convert_stage="New",
        health_score=72,
        last_contact_days=2,
        source="Sunday Service",
        notes="First time visitor, seemed very interested"
    )
    
    # Start conversation
    opening = await engine.start_conversation(context, "welcome")
    print(f"AI: {opening}")
    
    # Process responses
    history = []
    user_responses = [
        "Oh hello! Yes, I remember visiting. Thank you for calling!",
        "I enjoyed the service very much. The sermon really touched me.",
        "Yes, I plan to come this Sunday!",
        "Thank you so much for calling. God bless you too!"
    ]
    
    for user_input in user_responses:
        response = await engine.process_response(user_input, context, history, "welcome")
        print(f"User: {user_input}")
        print(f"AI: {response}")
        
        history.append({"user": user_input, "assistant": response})
    
    # Closing
    closing = await engine.generate_closing(context, history)
    print(f"AI: {closing}")


if __name__ == "__main__":
    import asyncio
    asyncio.run(example_conversation())
