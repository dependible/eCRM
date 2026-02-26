"""
Pydantic models for AI Service API
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class PersonalityType(str, Enum):
    RELATIONAL = "relational"
    ANALYTICAL = "analytical"
    ACTION_ORIENTED = "action_oriented"
    REFLECTIVE = "reflective"


class SentimentLabel(str, Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"
    DISTRESSED = "distressed"


class UrgencyLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


# Churn Prediction Models
class ChurnPredictionRequest(BaseModel):
    convert_id: str
    features: Optional[Dict[str, Any]] = None


class ChurnPredictionResponse(BaseModel):
    convert_id: str
    churn_probability: float = Field(..., ge=0, le=1)
    time_to_churn_days: Optional[int] = None
    contributing_factors: List[Dict[str, Any]]
    risk_level: str
    recommendations: List[str]
    timestamp: datetime = Field(default_factory=datetime.utcnow)


class BatchChurnPredictionRequest(BaseModel):
    convert_ids: List[str]


class BatchChurnPredictionResponse(BaseModel):
    predictions: List[ChurnPredictionResponse]
    total_processed: int
    processing_time_ms: float


# Sentiment Analysis Models
class SentimentAnalysisRequest(BaseModel):
    text: str
    context: Optional[Dict[str, Any]] = None


class SentimentAnalysisResponse(BaseModel):
    text: str
    sentiment_score: float = Field(..., ge=-1, le=1)
    sentiment_label: SentimentLabel
    emotion_tags: List[str]
    urgency_flag: bool
    urgency_level: Optional[UrgencyLevel]
    confidence: float = Field(..., ge=0, le=1)
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# Personality Profiling Models
class PersonalityProfileRequest(BaseModel):
    convert_id: str
    behavioral_features: Optional[Dict[str, float]] = None


class PersonalityTraitScore(BaseModel):
    trait: str
    score: float = Field(..., ge=0, le=100)


class PersonalityProfileResponse(BaseModel):
    convert_id: str
    personality_type: PersonalityType
    confidence: float = Field(..., ge=0, le=1)
    trait_scores: List[PersonalityTraitScore]
    communication_preferences: Dict[str, Any]
    optimal_channel: str
    optimal_contact_time: str
    engagement_strategies: List[str]


# Worker Matching Models
class WorkerMatchRequest(BaseModel):
    convert_id: str
    convert_features: Dict[str, Any]
    exclude_worker_ids: Optional[List[str]] = None


class WorkerMatchScore(BaseModel):
    worker_id: str
    worker_name: str
    match_score: float = Field(..., ge=0, le=100)
    match_reasons: List[str]
    capacity_available: int
    retention_rate: float
    specialty_match: bool


class WorkerMatchResponse(BaseModel):
    convert_id: str
    recommended_workers: List[WorkerMatchScore]
    best_match: WorkerMatchScore
    matching_factors: Dict[str, float]


# Recommendation Models
class RecommendationRequest(BaseModel):
    convert_id: str
    current_context: Optional[Dict[str, Any]] = None


class Recommendation(BaseModel):
    action_type: str
    priority: int
    description: str
    expected_impact: str
    channel: Optional[str] = None
    timing: Optional[str] = None


class RecommendationResponse(BaseModel):
    convert_id: str
    recommendations: List[Recommendation]
    overall_strategy: str
    priority_order: List[str]


# Message Generation Models
class MessageGenerationRequest(BaseModel):
    convert_id: str
    message_type: str  # welcome, follow_up, class_invite, milestone, etc.
    tone: str = "warm"  # warm, professional, urgent, pastoral
    channel: str = "whatsapp"  # sms, whatsapp, email
    context: Optional[Dict[str, Any]] = None


class MessageGenerationResponse(BaseModel):
    message: str
    channel: str
    character_count: int
    variables_used: List[str]
    alternative_versions: List[str]
    timestamp: datetime = Field(default_factory=datetime.utcnow)


# Optimal Timing Models
class OptimalTimingRequest(BaseModel):
    convert_id: str
    preferred_channels: Optional[List[str]] = None


class TimeSlot(BaseModel):
    day: str
    time_range: str
    confidence: float
    recommended_channel: str


class OptimalTimingResponse(BaseModel):
    convert_id: str
    best_time_slots: List[TimeSlot]
    timezone: str
    avoid_times: List[str]
    channel_recommendations: Dict[str, TimeSlot]


# Health Check
class HealthCheckResponse(BaseModel):
    status: str
    version: str
    models_loaded: bool
    redis_connected: bool
    database_connected: bool
    uptime_seconds: float
