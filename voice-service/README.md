# Dependify Voice AI Backend Infrastructure

Complete voice AI infrastructure for the Dependify Evangelism CRM.

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Asterisk PBX  │────▶│    Deepgram      │────▶│  TTS Service    │
│   (SIP/PBX)     │     │   (STT)          │     │  (Nigerian)     │
└────────┬────────┘     └────────┬─────────┘     └────────┬────────┘
         │                       │                        │
         │              ┌────────▼─────────┐              │
         └─────────────▶│ Voice Orchestrator│◀─────────────┘
                         │   (GPT-4o Brain)  │
                         └────────┬─────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    ▼             ▼             ▼
              ┌──────────┐ ┌──────────┐ ┌──────────┐
              │PostgreSQL│ │  Redis   │ │ OpenAI   │
              └──────────┘ └──────────┘ └──────────┘
```

## Services

### 1. Asterisk PBX Server
- SIP trunking with Africa's Talking
- AGI scripts for conversation handling
- Audio streaming and recording

### 2. Deepgram STT Service
- Real-time speech-to-text
- Nigerian English model
- Sentiment analysis

### 3. TTS Service
- XTTS v2 with Nigerian accent
- Voice cloning from reference audio
- Caching for efficiency

### 4. Voice Orchestrator
- Conversation state management
- GPT-4o integration
- Distress detection and alerting

## Quick Start

```bash
# Copy environment file
cp .env.example .env

# Edit with your API keys
nano .env

# Start all services
docker-compose up -d

# Check health
curl http://localhost:8001/health  # AI Service
curl http://localhost:8002/health  # Deepgram STT
curl http://localhost:8003/health  # TTS Service
curl http://localhost:8004/health  # Orchestrator
```

## Configuration

### Asterisk Configuration
- `config/extensions.conf` - Dialplan
- `config/pjsip.conf` - SIP trunking
- `config/manager.conf` - AMI access

### TTS Voice Profiles
Add reference audio files to `tts/reference_audio/`:
- `nigerian_female.wav` - Female Nigerian voice
- `nigerian_male.wav` - Male Nigerian voice

## API Endpoints

### Orchestrator (Port 8004)
- `POST /conversation/start` - Start new conversation
- `POST /conversation/respond` - Generate AI response
- `POST /call/initiate` - Initiate outbound call

### TTS Service (Port 8003)
- `POST /generate` - Generate TTS audio
- `GET /voices` - List available voices
- `POST /clone` - Clone custom voice

### STT Service (Port 8002)
- `POST /transcribe` - Transcribe audio file
- `WS /ws/transcribe/{call_id}` - Real-time transcription

## Nigeria-Specific Features

1. **Nigerian English Model** - Deepgram trained on Nigerian accents
2. **Nigerian Voice Cloning** - TTS with natural Nigerian intonation
3. **Religious Context** - AI trained for pastoral conversations
4. **Local Time Handling** - Proper timezone support
5. **Africa's Talking Integration** - SIP trunking for Nigerian numbers
