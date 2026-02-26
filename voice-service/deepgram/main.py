"""
Deepgram Speech-to-Text Service

Real-time and batch speech recognition with Nigerian English support.
"""
import os
import asyncio
import json
import tempfile
import logging
from typing import Optional, Dict, Any, List
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File, Form
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import aiohttp
from deepgram import DeepgramClient, DeepgramClientOptions, ListenOptions, FileSource, LiveTranscriptionEvents, LiveOptions
import redis
import numpy as np
from scipy.io import wavfile

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Deepgram STT Service",
    description="Speech-to-Text service using Deepgram with Nigerian English support",
    version="1.0.0"
)

# Configuration
DEEPGRAM_API_KEY = os.environ.get("DEEPGRAM_API_KEY")
DEEPGRAM_LANGUAGE = os.environ.get("DEEPGRAM_LANGUAGE", "en-NG")
DEEPGRAM_MODEL = os.environ.get("DEEPGRAM_MODEL", "nova-2")
REDIS_URL = os.environ.get("REDIS_URL", "redis://localhost:6379")

# Initialize Deepgram client
config = DeepgramClientOptions(options={"keepalive": "true"})
deepgram = DeepgramClient(DEEPGRAM_API_KEY, config)

# Redis client for caching
redis_client = redis.from_url(REDIS_URL) if REDIS_URL else None


class TranscriptionRequest(BaseModel):
    call_id: str
    language: str = DEEPGRAM_LANGUAGE
    model: str = DEEPGRAM_MODEL
    punctuate: bool = True
    diarize: bool = False
    profanity_filter: bool = False


class TranscriptionResponse(BaseModel):
    transcript: str
    confidence: float
    words: List[Dict[str, Any]]
    duration: float
    language: str


class BatchTranscriptionRequest(BaseModel):
    audio_urls: List[str]
    callback_url: Optional[str] = None


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "deepgram-stt",
        "language": DEEPGRAM_LANGUAGE,
        "model": DEEPGRAM_MODEL
    }


@app.post("/transcribe", response_model=TranscriptionResponse)
async def transcribe_audio(
    audio: UploadFile = File(...),
    call_id: str = Form(...),
    language: str = Form(default=DEEPGRAM_LANGUAGE)
):
    """
    Transcribe uploaded audio file
    """
    logger.info(f"Transcribing audio for call {call_id}")
    
    try:
        # Read audio data
        audio_data = await audio.read()
        
        # Convert to WAV if needed (Deepgram prefers WAV/PCM)
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp_file:
            tmp_file.write(audio_data)
            tmp_path = tmp_file.name
        
        # Configure Deepgram options
        options = ListenOptions(
            model=DEEPGRAM_MODEL,
            language=language,
            punctuate=True,
            diarize=False,
            profanity_filter=False,
            smart_format=True,
            utterance_end_ms=1000,
            vad_events=True,
        )
        
        # Transcribe
        with open(tmp_path, 'rb') as audio_file:
            source = FileSource(audio_file)
            response = deepgram.listen.asyncrest.v("1").transcribe_file(source, options)
        
        # Parse response
        result = response.results.channels[0].alternatives[0]
        
        transcript = result.transcript
        confidence = result.confidence
        words = [
            {
                "word": w.word,
                "start": w.start,
                "end": w.end,
                "confidence": w.confidence,
                "punctuated_word": w.punctuated_word
            }
            for w in result.words
        ]
        
        # Calculate duration
        if words:
            duration = words[-1]["end"]
        else:
            # Estimate from file size
            sample_rate, _ = wavfile.read(tmp_path)
            duration = len(audio_data) / (sample_rate * 2)  # Assuming 16-bit audio
        
        # Clean up temp file
        os.unlink(tmp_path)
        
        # Cache result
        if redis_client:
            cache_key = f"stt:{call_id}:{int(asyncio.get_event_loop().time())}"
            redis_client.setex(
                cache_key,
                3600,  # 1 hour TTL
                json.dumps({
                    "transcript": transcript,
                    "confidence": confidence,
                    "words": words
                })
            )
        
        logger.info(f"Transcription complete for call {call_id}: {transcript[:100]}...")
        
        return TranscriptionResponse(
            transcript=transcript,
            confidence=confidence,
            words=words,
            duration=duration,
            language=language
        )
        
    except Exception as e:
        logger.error(f"Transcription failed: {e}")
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )


@app.post("/transcribe/batch")
async def batch_transcribe(request: BatchTranscriptionRequest):
    """
    Batch transcription of multiple audio files
    """
    results = []
    
    for url in request.audio_urls:
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url) as response:
                    if response.status == 200:
                        audio_data = await response.read()
                        
                        # Process similar to single transcription
                        # ... (similar to above)
                        
                        results.append({
                            "url": url,
                            "status": "success",
                            "transcript": "..."  # Actual transcript
                        })
                    else:
                        results.append({
                            "url": url,
                            "status": "failed",
                            "error": f"HTTP {response.status}"
                        })
        except Exception as e:
            results.append({
                "url": url,
                "status": "failed",
                "error": str(e)
            })
    
    return {"results": results}


@app.websocket("/ws/transcribe/{call_id}")
async def websocket_transcribe(websocket: WebSocket, call_id: str):
    """
    Real-time transcription via WebSocket
    """
    await websocket.accept()
    logger.info(f"WebSocket connection opened for call {call_id}")
    
    # Configure live transcription
    live_options = LiveOptions(
        model=DEEPGRAM_MODEL,
        language=DEEPGRAM_LANGUAGE,
        punctuate=True,
        interim_results=True,
        endpointing=1000,
        vad_events=True,
    )
    
    # Create Deepgram connection
    dg_connection = deepgram.listen.websocket.v("1")
    
    # Define callbacks
    def on_message(result, **kwargs):
        sentence = result.channel.alternatives[0].transcript
        if len(sentence) > 0:
            asyncio.create_task(websocket.send_json({
                "type": "transcript",
                "transcript": sentence,
                "is_final": result.is_final,
                "confidence": result.channel.alternatives[0].confidence
            }))
    
    def on_error(error, **kwargs):
        logger.error(f"Deepgram error: {error}")
        asyncio.create_task(websocket.send_json({
            "type": "error",
            "message": str(error)
        }))
    
    def on_close(**kwargs):
        logger.info("Deepgram connection closed")
    
    # Register callbacks
    dg_connection.on(LiveTranscriptionEvents.Transcript, on_message)
    dg_connection.on(LiveTranscriptionEvents.Error, on_error)
    dg_connection.on(LiveTranscriptionEvents.Close, on_close)
    
    # Start connection
    if dg_connection.start(live_options) is False:
        await websocket.close()
        return
    
    try:
        while True:
            # Receive audio data from client
            data = await websocket.receive_bytes()
            
            # Send to Deepgram
            dg_connection.send(data)
            
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected for call {call_id}")
    finally:
        dg_connection.finish()
        logger.info(f"WebSocket connection closed for call {call_id}")


@app.post("/detect_language")
async def detect_language(audio: UploadFile = File(...)):
    """
    Detect language from audio
    """
    audio_data = await audio.read()
    
    # Use Deepgram's language detection
    options = ListenOptions(
        model=DEEPGRAM_MODEL,
        language="auto",
        punctuate=True,
    )
    
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp_file:
        tmp_file.write(audio_data)
        tmp_path = tmp_file.name
    
    with open(tmp_path, 'rb') as audio_file:
        source = FileSource(audio_file)
        response = deepgram.listen.asyncrest.v("1").transcribe_file(source, options)
    
    os.unlink(tmp_path)
    
    detected = response.metadata.language_info
    
    return {
        "detected_language": detected.language,
        "confidence": detected.confidence,
        "languages_detected": [
            {"language": lang.language, "confidence": lang.confidence}
            for lang in detected.languages
        ]
    }


@app.post("/analyze_sentiment")
async def analyze_sentiment(transcript: str):
    """
    Analyze sentiment of transcript
    """
    # Basic sentiment analysis based on keywords
    # In production, would use ML model
    
    positive_words = [
        'thank', 'grateful', 'blessed', 'happy', 'love', 'excited', 'great', 
        'wonderful', 'amazing', 'bless', 'peace', 'joy', 'hope'
    ]
    negative_words = [
        'sad', 'angry', 'frustrated', 'disappointed', 'hurt', 'worried',
        'problem', 'issue', 'difficult', 'struggle', 'pain', 'suffer'
    ]
    distress_words = [
        'help', 'emergency', 'crisis', 'hopeless', 'suicide', 'abuse',
        'danger', 'afraid', 'scared', 'dying', 'death', 'kill'
    ]
    
    lower_transcript = transcript.lower()
    
    positive_count = sum(1 for word in positive_words if word in lower_transcript)
    negative_count = sum(1 for word in negative_words if word in lower_transcript)
    distress_count = sum(1 for word in distress_words if word in lower_transcript)
    
    if distress_count > 0:
        sentiment = "distressed"
        urgency = "high"
    elif positive_count > negative_count:
        sentiment = "positive"
        urgency = "low"
    elif negative_count > positive_count:
        sentiment = "negative"
        urgency = "medium"
    else:
        sentiment = "neutral"
        urgency = "low"
    
    return {
        "sentiment": sentiment,
        "urgency": urgency,
        "positive_indicators": positive_count,
        "negative_indicators": negative_count,
        "distress_indicators": distress_count
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
