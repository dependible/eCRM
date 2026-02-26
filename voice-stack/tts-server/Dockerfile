FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    libsndfile1 \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install PyTorch (CPU version for smaller image)
RUN pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu

# Install TTS
RUN pip install TTS

# Copy application
COPY . .

# Create directories
RUN mkdir -p /models /cache

# Expose port
EXPOSE 8002

# Run the service
CMD ["python", "main.py"]
