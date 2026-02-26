"""
Text-to-Speech Service with Nigerian Accent Support

Supports multiple TTS engines with Nigerian English voice cloning.
"""
import os
import asyncio
import hashlib
import json
import tempfile
import logging
from typing import Optional, Dict, List
from pathlib import Path
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from pydantic import BaseModel
import torch
import torchaudio
import redis
import aiohttp
from TTS.api import TTS
from TTS.tts.configs.xtts_config import XttsConfig
from TTS.tts.models.xtts import Xtts

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="TTS Service",
    description="Text-to-Speech service with Nigerian accent support",
    version="1.0.0"
)

# Configuration
TTS_MODEL = os.environ.get("TTS_MODEL", "tts_models/multilingual/multi-dataset/xtts_v2")
REFERENCE_AUDIO = os.environ.get("REFERENCE_AUDIO", "/app/reference_audio/nigerian_female.wav")
REDIS_URL = os.environ.get("REDIS_URL", "redis://localhost:6379")
OUTPUT_DIR = Path("/app/output")
CACHE_DIR = Path("/app/cache")

# Ensure directories exist
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
CACHE_DIR.mkdir(parents=True, exist_ok=True)

# Redis client for caching
redis_client = redis.from_url(REDIS_URL) if REDIS_URL else None

# Initialize TTS model (lazy loaded)
_tts_model = None

def get_tts_model():
    """Lazy load TTS model"""
    global _tts_model
    if _tts_model is None:
        logger.info(f"Loading TTS model: {TTS_MODEL}")
        _tts_model = TTS(TTS_MODEL)
        if torch.cuda.is_available():
            _tts_model.to_cuda()
        logger.info("TTS model loaded successfully")
    return _tts_model


class TTSRequest(BaseModel):
    text: str
    voice: str = "nigerian_female"  # nigerian_female, nigerian_male, english_female, english_male
    speed: float = 1.0
    pitch: float = 1.0
    call_id: Optional[str] = None
    output_format: str = "wav"  # wav, mp3, ogg


class TTSResponse(BaseModel):
    audio_path: str
    audio_url: str
    duration_seconds: float
    cache_hit: bool


class VoiceProfile(BaseModel):
    id: str
    name: str
    accent: str
    gender: str
    reference_audio: str
    description: str


# Available voice profiles
VOICE_PROFILES: Dict[str, VoiceProfile] = {
    "nigerian_female": VoiceProfile(
        id="nigerian_female",
        name="Grace - Nigerian Female",
        accent="Nigerian English",
        gender="female",
        reference_audio="/app/reference_audio/nigerian_female.wav",
        description="Warm, friendly Nigerian female voice with clear pronunciation"
    ),
    "nigerian_male": VoiceProfile(
        id="nigerian_male",
        name="Emmanuel - Nigerian Male",
        accent="Nigerian English",
        gender="male",
        reference_audio="/app/reference_audio/nigerian_male.wav",
        description="Professional, caring Nigerian male voice"
    ),
    "english_female": VoiceProfile(
        id="english_female",
        name="Sarah - English Female",
        accent="British English",
        gender="female",
        reference_audio="/app/reference_audio/english_female.wav",
        description="Clear, professional British English female voice"
    ),
    "english_male": VoiceProfile(
        id="english_male",
        name="David - English Male",
        accent="American English",
        gender="male",
        reference_audio="/app/reference_audio/english_male.wav",
        description="Friendly American English male voice"
    ),
}


@app.on_event("startup")
async def startup_event():
    """Pre-warm the model on startup"""
    # Load model in background
    asyncio.create_task(asyncio.to_thread(get_tts_model))


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    model_loaded = _tts_model is not None
    return {
        "status": "healthy",
        "service": "tts-service",
        "model": TTS_MODEL,
        "model_loaded": model_loaded,
        "cuda_available": torch.cuda.is_available()
    }


@app.get("/voices")
async def list_voices():
    """List available voice profiles"""
    return {
        "voices": [
            {
                "id": v.id,
                "name": v.name,
                "accent": v.accent,
                "gender": v.gender,
                "description": v.description
            }
            for v in VOICE_PROFILES.values()
        ]
    }


@app.post("/generate", response_model=TTSResponse)
async def generate_tts(request: TTSRequest):
    """
    Generate TTS audio from text
    """
    logger.info(f"Generating TTS for text: {request.text[:50]}...")
    
    # Check cache first
    cache_key = hashlib.md5(
        f"{request.text}:{request.voice}:{request.speed}:{request.pitch}".encode()
    ).hexdigest()
    
    cached_path = CACHE_DIR / f"{cache_key}.wav"
    if cached_path.exists():
        logger.info(f"Cache hit for key: {cache_key}")
        # Get duration
        info = torchaudio.info(cached_path)
        duration = info.num_frames / info.sample_rate
        
        return TTSResponse(
            audio_path=str(cached_path),
            audio_url=f"/audio/{cache_key}.wav",
            duration_seconds=duration,
            cache_hit=True
        )
    
    # Get voice profile
    voice_profile = VOICE_PROFILES.get(request.voice)
    if not voice_profile:
        raise HTTPException(status_code=400, detail=f"Unknown voice: {request.voice}")
    
    # Generate TTS
    try:
        tts = get_tts_model()
        
        # Prepare output path
        output_path = OUTPUT_DIR / f"{request.call_id or cache_key}.wav"
        
        # Get reference audio
        ref_audio = voice_profile.reference_audio
        if not os.path.exists(ref_audio):
            # Fallback to default
            ref_audio = REFERENCE_AUDIO
        
        # Generate speech with voice cloning
        def generate():
            tts.tts_to_file(
                text=request.text,
                file_path=str(output_path),
                language="en",
                speaker_wav=ref_audio,
                speed=request.speed,
            )
        
        # Run in thread to not block
        await asyncio.to_thread(generate)
        
        # Get duration
        info = torchaudio.info(output_path)
        duration = info.num_frames / info.sample_rate
        
        # Cache the result
        if output_path.exists():
            import shutil
            shutil.copy(output_path, cached_path)
        
        logger.info(f"TTS generated successfully: {duration:.2f}s")
        
        return TTSResponse(
            audio_path=str(output_path),
            audio_url=f"/audio/{output_path.name}",
            duration_seconds=duration,
            cache_hit=False
        )
        
    except Exception as e:
        logger.error(f"TTS generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/audio/{filename}")
async def get_audio(filename: str):
    """Serve generated audio files"""
    # Check cache first
    cache_path = CACHE_DIR / filename
    if cache_path.exists():
        return FileResponse(
            cache_path,
            media_type="audio/wav",
            filename=filename
        )
    
    # Check output directory
    output_path = OUTPUT_DIR / filename
    if output_path.exists():
        return FileResponse(
            output_path,
            media_type="audio/wav",
            filename=filename
        )
    
    raise HTTPException(status_code=404, detail="Audio file not found")


@app.post("/generate/preview")
async def generate_preview(voice: str, sample_text: str = "Hello, this is a test of the text to speech system."):
    """
    Generate a preview of a voice
    """
    request = TTSRequest(
        text=sample_text,
        voice=voice,
        call_id=f"preview_{voice}"
    )
    return await generate_tts(request)


@app.post("/batch")
async def batch_generate(requests: List[TTSRequest], background_tasks: BackgroundTasks):
    """
    Batch TTS generation
    """
    results = []
    
    for req in requests:
        try:
            result = await generate_tts(req)
            results.append({
                "call_id": req.call_id,
                "status": "success",
                "audio_url": result.audio_url,
                "duration": result.duration_seconds
            })
        except Exception as e:
            results.append({
                "call_id": req.call_id,
                "status": "failed",
                "error": str(e)
            })
    
    return {"results": results}


@app.post("/clone")
async def clone_voice(
    reference_audio: UploadFile = File(...),
    voice_id: str = Form(...),
    name: str = Form(...),
    accent: str = Form(default="custom")
):
    """
    Clone a voice from reference audio
    """
    # Save reference audio
    ref_path = Path(f"/app/reference_audio/{voice_id}.wav")
    
    audio_data = await reference_audio.read()
    with open(ref_path, 'wb') as f:
        f.write(audio_data)
    
    # Add to voice profiles
    VOICE_PROFILES[voice_id] = VoiceProfile(
        id=voice_id,
        name=name,
        accent=accent,
        gender="custom",
        reference_audio=str(ref_path),
        description=f"Custom cloned voice: {name}"
    )
    
    return {
        "voice_id": voice_id,
        "status": "created",
        "reference_audio": str(ref_path)
    }


@app.post("/ssml")
async def generate_from_ssml(ssml: str, voice: str = "nigerian_female"):
    """
    Generate TTS from SSML markup
    """
    # Parse SSML and extract text with prosody markers
    # For now, strip tags and use as plain text
    import re
    text = re.sub('<[^<]+?>', '', ssml)
    
    request = TTSRequest(text=text, voice=voice)
    return await generate_tts(request)


@app.get("/cache/stats")
async def cache_stats():
    """Get cache statistics"""
    cache_files = list(CACHE_DIR.glob("*.wav"))
    total_size = sum(f.stat().st_size for f in cache_files)
    
    return {
        "cached_files": len(cache_files),
        "total_size_mb": total_size / (1024 * 1024),
        "cache_dir": str(CACHE_DIR)
    }


@app.delete("/cache/clear")
async def clear_cache():
    """Clear the TTS cache"""
    import shutil
    for f in CACHE_DIR.glob("*.wav"):
        f.unlink()
    return {"status": "cache cleared"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)
