# TTS Service with Nigerian Accent Support
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    ffmpeg \
    espeak-ng \
    espeak-ng-data \
    libespeak-ng1 \
    libsndfile1 \
    git \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy reference audio for voice cloning
COPY reference_audio/ /app/reference_audio/

# Copy application
COPY . .

# Create directories
RUN mkdir -p /app/models /app/cache /app/output

EXPOSE 8003

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8003"]
