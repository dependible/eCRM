# Dependify AI Service

AI microservice for the Dependify Evangelism CRM.

## Features

- **Churn Prediction**: XGBoost-based model for predicting convert disengagement
- **Sentiment Analysis**: NLP pipeline for message sentiment and urgency detection
- **Personality Profiling**: K-means clustering for personality classification
- **Worker Matching**: AI-powered worker-convert matching
- **Recommendations**: Next best action recommendations
- **Message Generation**: AI-generated personalized messages
- **Optimal Timing**: Best time to contact converts

## Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # or `venv\Scripts\activate` on Windows

# Install dependencies
pip install -r requirements.txt

# Run the service
uvicorn app.main:app --reload --port 8001
```

## API Endpoints

### Churn Prediction
- `POST /api/v1/churn/predict` - Predict churn for single convert
- `POST /api/v1/churn/predict/batch` - Batch prediction

### Sentiment Analysis
- `POST /api/v1/sentiment/analyze` - Analyze text sentiment
- `POST /api/v1/sentiment/analyze/batch` - Batch analysis

### Personality Profiling
- `POST /api/v1/personality/profile` - Get personality profile

### Worker Matching
- `POST /api/v1/matching/find` - Find best worker match

### Recommendations
- `POST /api/v1/recommendations/generate` - Generate recommendations

### Message Generation
- `POST /api/v1/messages/generate` - Generate personalized message

### Optimal Timing
- `POST /api/v1/timing/calculate` - Calculate optimal contact time

## Environment Variables

Create a `.env` file:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/dependify
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=your_openai_api_key
```

## Docker

```bash
docker build -t dependify-ai .
docker run -p 8001:8001 dependify-ai
```
