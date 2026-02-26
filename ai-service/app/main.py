"""
Dependify AI Microservice

FastAPI-based AI service for:
- Churn prediction
- Sentiment analysis
- Personality profiling
- Worker matching
- Recommendations
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
import time
import sys

from .config import settings
from .schemas import HealthCheckResponse
from .routers.api import (
    churn_router, sentiment_router, personality_router,
    matching_router, recommendation_router, message_router, timing_router
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

# Track start time
START_TIME = time.time()

# Check connections
redis_connected = False
database_connected = False


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    global redis_connected, database_connected
    
    logger.info("Starting Dependify AI Service...")
    
    # Check Redis connection
    try:
        import redis
        r = redis.from_url(settings.REDIS_URL)
        r.ping()
        redis_connected = True
        logger.info("Redis connection successful")
    except Exception as e:
        logger.warning(f"Redis connection failed: {e}")
    
    # Check database connection
    try:
        import asyncpg
        conn = await asyncpg.connect(settings.DATABASE_URL)
        await conn.close()
        database_connected = True
        logger.info("Database connection successful")
    except Exception as e:
        logger.warning(f"Database connection failed: {e}")
    
    logger.info("AI Service started successfully")
    
    yield
    
    logger.info("Shutting down AI Service...")


# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="""
    ## Dependify AI Microservice
    
    AI-powered features for the Dependify Evangelism CRM:
    
    ### Features
    - **Churn Prediction**: Predict convert disengagement risk
    - **Sentiment Analysis**: Analyze message sentiment and urgency
    - **Personality Profiling**: Classify converts for personalized engagement
    - **Worker Matching**: AI-powered worker-convert matching
    - **Recommendations**: Next best action recommendations
    - **Message Generation**: AI-generated personalized messages
    - **Optimal Timing**: Best time to contact converts
    
    ### Authentication
    API requests require Bearer token authentication.
    """,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(churn_router, prefix=settings.API_PREFIX)
app.include_router(sentiment_router, prefix=settings.API_PREFIX)
app.include_router(personality_router, prefix=settings.API_PREFIX)
app.include_router(matching_router, prefix=settings.API_PREFIX)
app.include_router(recommendation_router, prefix=settings.API_PREFIX)
app.include_router(message_router, prefix=settings.API_PREFIX)
app.include_router(timing_router, prefix=settings.API_PREFIX)


@app.get("/", response_model=dict)
async def root():
    """Root endpoint"""
    return {
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health", response_model=HealthCheckResponse)
async def health_check():
    """Health check endpoint"""
    return HealthCheckResponse(
        status="healthy" if (redis_connected or database_connected) else "degraded",
        version=settings.APP_VERSION,
        models_loaded=True,
        redis_connected=redis_connected,
        database_connected=database_connected,
        uptime_seconds=time.time() - START_TIME
    )


@app.get("/ready")
async def readiness():
    """Readiness probe"""
    if not redis_connected and not database_connected:
        raise HTTPException(status_code=503, detail="Service not ready")
    return {"status": "ready"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8001,
        reload=settings.DEBUG
    )
