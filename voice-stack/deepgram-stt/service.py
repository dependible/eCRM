"""
Deepgram STT (Speech-to-Text) Service
Real-time streaming transcription for Voice AI calls
"""
import asyncio
import json
import logging
from typing import Optional, Callable, AsyncGenerator
from dataclasses import dataclass
from enum import Enum

import websockets
from websockets.client import WebSocketClientProtocol

logger = logging.getLogger(__name__)


class TranscriptionEvent(Enum):
    INTERIM = "interim"
    FINAL = "final"
    UTTERANCE_END = "utterance_end"


@dataclass
class TranscriptionResult:
    text: str
    is_final: bool
    confidence: float
    start: float
    end: float
    words: list[dict]


class DeepgramSTTService:
    """
    Real-time Speech-to-Text using Deepgram's streaming API.
    
    Features:
    - Nigerian English language model
    - Real-time streaming transcription
    - Utterance detection
    - Sentiment analysis hooks
    """
    
    DEEPGRAM_WS_URL = "wss://api.deepgram.com/v1/listen"
    
    # Nigerian English model configuration
    MODEL_CONFIG = {
        "model": "nova-2",
        "language": "en",
        "punctuate": True,
        "smart_format": True,
        "interim_results": True,
        "endpointing": 500,  # ms of silence to trigger utterance end
        "utterance_end_ms": 1000,
        "vad_events": True,
        "encoding": "mulaw",
        "sample_rate": 8000,
        "channels": 1,
    }
    
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.ws: Optional[WebSocketClientProtocol] = None
        self.on_transcription: Optional[Callable] = None
        self.on_utterance_end: Optional[Callable] = None
        self._running = False
        self._transcript_buffer = []
    
    async def connect(self) -> bool:
        """Establish WebSocket connection to Deepgram"""
        try:
            url = f"{self.DEEPGRAM_WS_URL}?{'&'.join(f'{k}={v}' for k, v in self.MODEL_CONFIG.items())}"
            
            self.ws = await websockets.connect(
                url,
                extra_headers={"Authorization": f"Token {self.api_key}"}
            )
            self._running = True
            logger.info("Connected to Deepgram STT service")
            return True
        except Exception as e:
            logger.error(f"Failed to connect to Deepgram: {e}")
            return False
    
    async def disconnect(self):
        """Close the WebSocket connection"""
        self._running = False
        if self.ws:
            # Send close message
            await self.ws.send(json.dumps({"type": "CloseStream"}))
            await self.ws.close()
            self.ws = None
            logger.info("Disconnected from Deepgram STT service")
    
    async def send_audio(self, audio_data: bytes):
        """Send audio data to Deepgram for transcription"""
        if self.ws and self._running:
            try:
                await self.ws.send(audio_data)
            except Exception as e:
                logger.error(f"Error sending audio to Deepgram: {e}")
    
    async def receive_transcriptions(self) -> AsyncGenerator[TranscriptionResult, None]:
        """Receive transcription results from Deepgram"""
        if not self.ws:
            return
        
        try:
            async for message in self.ws:
                if not self._running:
                    break
                
                data = json.loads(message)
                
                # Handle different message types
                if data.get("type") == "Results":
                    channel = data.get("channel", {})
                    alternatives = channel.get("alternatives", [])
                    
                    if alternatives:
                        alt = alternatives[0]
                        result = TranscriptionResult(
                            text=alt.get("transcript", ""),
                            is_final=data.get("is_final", False),
                            confidence=alt.get("confidence", 0.0),
                            start=data.get("start", 0.0),
                            end=data.get("duration", 0.0) + data.get("start", 0.0),
                            words=alt.get("words", [])
                        )
                        yield result
                
                elif data.get("type") == "UtteranceEnd":
                    if self.on_utterance_end:
                        await self.on_utterance_end(data)
        
        except websockets.exceptions.ConnectionClosed:
            logger.info("Deepgram connection closed")
        except Exception as e:
            logger.error(f"Error receiving transcriptions: {e}")
    
    async def process_audio_stream(self, audio_stream: AsyncGenerator[bytes, None]):
        """
        Process an audio stream end-to-end.
        
        Args:
            audio_stream: Async generator yielding audio chunks
            
        Yields:
            TranscriptionResult objects
        """
        if not await self.connect():
            return
        
        # Create tasks for sending and receiving
        async def sender():
            async for chunk in audio_stream:
                await self.send_audio(chunk)
            await self.disconnect()
        
        async def receiver():
            async for result in self.receive_transcriptions():
                yield result
        
        # Run sender in background
        sender_task = asyncio.create_task(sender())
        
        # Yield results from receiver
        try:
            async for result in receiver():
                yield result
        finally:
            sender_task.cancel()
            try:
                await sender_task
            except asyncio.CancelledError:
                pass


class NigerianEnglishProcessor:
    """
    Post-processor for Nigerian English transcriptions.
    Handles common transcription errors and Nigerian expressions.
    """
    
    # Common Nigerian expressions and their standardized forms
    NIGERIAN_TERMS = {
        "oya": "okay",  # Pidgin
        "na wa": "wow",  # Pidgin expression
        "abeg": "please",  # Pidgin
        "nna": "nna",  # Igbo title
        "brother": "brother",
        "sister": "sister",
        "pastor": "pastor",
        "bishop": "bishop",
        "daddy": "daddy",  # Common way to address pastors
        "mummy": "mummy",
        "papa": "papa",
        "mama": "mama",
    }
    
    # Religious terms to preserve
    RELIGIOUS_TERMS = {
        "salvation", "baptism", "deliverance", "anointing", "testimony",
        "miracle", "prophecy", "vision", "revelation", "breakthrough",
        "healing", "blessing", "covenant", "altar", "revival", "crusade"
    }
    
    @classmethod
    def process(cls, text: str) -> str:
        """Process and normalize transcription text"""
        # Lower case for processing
        words = text.lower().split()
        processed = []
        
        for word in words:
            # Keep religious terms as-is
            if word in cls.RELIGIOUS_TERMS:
                processed.append(word)
            # Standardize Nigerian terms
            elif word in cls.NIGERIAN_TERMS:
                processed.append(cls.NIGERIAN_TERMS[word])
            else:
                processed.append(word)
        
        return " ".join(processed)
    
    @classmethod
    def detect_intent(cls, text: str) -> dict:
        """Detect intent from transcribed text"""
        text_lower = text.lower()
        
        intents = {
            "greeting": any(w in text_lower for w in ["hello", "hi", "good morning", "good afternoon", "good evening", "how are you"]),
            "agreement": any(w in text_lower for w in ["yes", "okay", "alright", "i will", "sure", "certainly", "amen"]),
            "disagreement": any(w in text_lower for w in ["no", "not", "don't", "cannot", "won't"]),
            "question": "?" in text or any(w in text_lower for w in ["what", "when", "where", "how", "why", "who", "which"]),
            "prayer_request": any(w in text_lower for w in ["pray for", "need prayer", "prayer request"]),
            "complaint": any(w in text_lower for w in ["problem", "issue", "complain", "not happy"]),
            "distress": any(w in text_lower for w in ["help me", "emergency", "urgent", "dying", "suicide", "danger"]),
        }
        
        return {k: v for k, v in intents.items() if v}


# Example usage
async def example_usage():
    """Example of how to use the Deepgram STT service"""
    
    async def audio_generator():
        """Simulated audio stream"""
        # In real use, this would be audio from Asterisk
        for _ in range(100):
            # Yield simulated mulaw audio chunks
            yield b'\xff' * 8000  # 1 second of silence
            await asyncio.sleep(0.1)
    
    stt = DeepgramSTTService(api_key="your_deepgram_api_key")
    
    async for result in stt.process_audio_stream(audio_generator()):
        processed = NigerianEnglishProcessor.process(result.text)
        intent = NigerianEnglishProcessor.detect_intent(result.text)
        
        print(f"Transcript: {processed}")
        print(f"Intent: {intent}")
        print(f"Final: {result.is_final}")


if __name__ == "__main__":
    asyncio.run(example_usage())
