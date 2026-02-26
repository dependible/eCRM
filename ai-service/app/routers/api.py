"""
AI Service API Routers
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import List
import time
import logging

from ..schemas import (
    ChurnPredictionRequest, ChurnPredictionResponse, BatchChurnPredictionRequest,
    BatchChurnPredictionResponse, SentimentAnalysisRequest, SentimentAnalysisResponse,
    PersonalityProfileRequest, PersonalityProfileResponse, PersonalityTraitScore,
    WorkerMatchRequest, WorkerMatchResponse, WorkerMatchScore,
    RecommendationRequest, RecommendationResponse, Recommendation,
    MessageGenerationRequest, MessageGenerationResponse,
    OptimalTimingRequest, OptimalTimingResponse, TimeSlot,
    HealthCheckResponse
)
from ..models.churn_model import ChurnPredictionModel
from ..models.sentiment_model import SentimentAnalyzer
from ..models.personality_model import PersonalityProfiler
from ..models.worker_matching import WorkerMatchingEngine
from ..models.recommendation_engine import RecommendationEngine

logger = logging.getLogger(__name__)

# Initialize models
churn_model = ChurnPredictionModel()
sentiment_analyzer = SentimentAnalyzer()
personality_profiler = PersonalityProfiler()
worker_matcher = WorkerMatchingEngine()
recommendation_engine = RecommendationEngine()

# Create routers
churn_router = APIRouter(prefix="/churn", tags=["Churn Prediction"])
sentiment_router = APIRouter(prefix="/sentiment", tags=["Sentiment Analysis"])
personality_router = APIRouter(prefix="/personality", tags=["Personality Profiling"])
matching_router = APIRouter(prefix="/matching", tags=["Worker Matching"])
recommendation_router = APIRouter(prefix="/recommendations", tags=["Recommendations"])
message_router = APIRouter(prefix="/messages", tags=["Message Generation"])
timing_router = APIRouter(prefix="/timing", tags=["Optimal Timing"])


# Churn Prediction Endpoints
@churn_router.post("/predict", response_model=ChurnPredictionResponse)
async def predict_churn(request: ChurnPredictionRequest):
    """Predict churn probability for a single convert"""
    try:
        # Use provided features or simulate
        features = request.features or {
            'attendance_rate': 65,
            'communication_response_rate': 45,
            'days_since_last_contact': 12,
            'health_score_trend': -3,
            'health_score_current': 58,
            'class_enrollment_status': 1,
            'class_attendance_rate': 70,
            'fellowship_attendance_rate': 40,
            'milestone_count': 2,
            'stage_progress_velocity': 0.8,
            'days_since_first_visit': 45,
            'interaction_count': 8,
            'sentiment_avg': 0.2,
            'source_type': 1,
        }
        
        result = churn_model.predict(features)
        
        return ChurnPredictionResponse(
            convert_id=request.convert_id,
            churn_probability=result['churn_probability'],
            time_to_churn_days=result['time_to_churn_days'],
            contributing_factors=result['contributing_factors'],
            risk_level=result['risk_level'],
            recommendations=result['recommendations']
        )
    except Exception as e:
        logger.error(f"Churn prediction failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@churn_router.post("/predict/batch", response_model=BatchChurnPredictionResponse)
async def predict_churn_batch(request: BatchChurnPredictionRequest):
    """Predict churn for multiple converts"""
    start_time = time.time()
    predictions = []
    
    for convert_id in request.convert_ids:
        # Simulate different feature sets
        import random
        features = {
            'attendance_rate': random.randint(40, 90),
            'communication_response_rate': random.randint(30, 80),
            'days_since_last_contact': random.randint(1, 30),
            'health_score_trend': random.uniform(-15, 10),
            'health_score_current': random.randint(30, 90),
            'class_enrollment_status': random.randint(0, 2),
            'class_attendance_rate': random.randint(40, 95),
            'fellowship_attendance_rate': random.randint(30, 90),
            'milestone_count': random.randint(0, 5),
            'stage_progress_velocity': random.uniform(0.2, 1.5),
            'days_since_first_visit': random.randint(7, 180),
            'interaction_count': random.randint(1, 20),
            'sentiment_avg': random.uniform(-0.5, 0.8),
            'source_type': random.randint(0, 4),
        }
        
        result = churn_model.predict(features)
        predictions.append(ChurnPredictionResponse(
            convert_id=convert_id,
            churn_probability=result['churn_probability'],
            time_to_churn_days=result['time_to_churn_days'],
            contributing_factors=result['contributing_factors'],
            risk_level=result['risk_level'],
            recommendations=result['recommendations']
        ))
    
    processing_time = (time.time() - start_time) * 1000
    
    return BatchChurnPredictionResponse(
        predictions=predictions,
        total_processed=len(predictions),
        processing_time_ms=processing_time
    )


# Sentiment Analysis Endpoints
@sentiment_router.post("/analyze", response_model=SentimentAnalysisResponse)
async def analyze_sentiment(request: SentimentAnalysisRequest):
    """Analyze sentiment of text"""
    try:
        result = sentiment_analyzer.analyze(request.text, request.context)
        
        return SentimentAnalysisResponse(
            text=request.text,
            sentiment_score=result.score,
            sentiment_label=result.label,
            emotion_tags=result.emotion_tags,
            urgency_flag=result.urgency_flag,
            urgency_level=result.urgency_level,
            confidence=result.confidence
        )
    except Exception as e:
        logger.error(f"Sentiment analysis failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@sentiment_router.post("/analyze/batch")
async def analyze_sentiment_batch(texts: List[str]):
    """Analyze sentiment for multiple texts"""
    results = sentiment_analyzer.analyze_batch(texts)
    return [
        SentimentAnalysisResponse(
            text=text,
            sentiment_score=r.score,
            sentiment_label=r.label,
            emotion_tags=r.emotion_tags,
            urgency_flag=r.urgency_flag,
            urgency_level=r.urgency_level,
            confidence=r.confidence
        )
        for text, r in zip(texts, results)
    ]


# Personality Profiling Endpoints
@personality_router.post("/profile", response_model=PersonalityProfileResponse)
async def get_personality_profile(request: PersonalityProfileRequest):
    """Get personality profile for a convert"""
    try:
        # Use provided features or derive from behavior
        if request.behavioral_features:
            features = request.behavioral_features
        else:
            # Simulate behavioral features
            features = {
                'social_orientation': 0.7,
                'detail_preference': 0.5,
                'decision_speed': 0.6,
                'spiritual_depth': 0.8,
                'communication_frequency': 0.5,
                'group_vs_individual': 0.6,
                'response_time_pattern': 0.7
            }
        
        profile = personality_profiler.predict(features)
        
        return PersonalityProfileResponse(
            convert_id=request.convert_id,
            personality_type=profile.personality_type,
            confidence=profile.confidence,
            trait_scores=[
                PersonalityTraitScore(trait=k, score=v)
                for k, v in profile.trait_scores.items()
            ],
            communication_preferences=profile.communication_preferences,
            optimal_channel=profile.optimal_channel,
            optimal_contact_time=profile.optimal_contact_time,
            engagement_strategies=profile.engagement_strategies
        )
    except Exception as e:
        logger.error(f"Personality profiling failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Worker Matching Endpoints
@matching_router.post("/find", response_model=WorkerMatchResponse)
async def find_worker_match(request: WorkerMatchRequest):
    """Find best worker match for a convert"""
    try:
        # Simulate available workers
        workers = [
            {
                'id': 'w1', 'name': 'Adaeze Okonkwo',
                'zones': ['Zone A'], 'specialties': ['new_convert_followup', 'mentorship'],
                'personality_type': 'relational', 'retention_rate': 0.92,
                'capacity': 35, 'current_load': 28, 'languages': ['english', 'igbo']
            },
            {
                'id': 'w2', 'name': 'Chukwuemeka Eze',
                'zones': ['Zone B'], 'specialties': ['class_enrollment'],
                'personality_type': 'analytical', 'retention_rate': 0.85,
                'capacity': 35, 'current_load': 32, 'languages': ['english']
            },
            {
                'id': 'w3', 'name': 'Blessing Ibrahim',
                'zones': ['Zone A'], 'specialties': ['at_risk_intervention', 'mentorship'],
                'personality_type': 'relational', 'retention_rate': 0.95,
                'capacity': 25, 'current_load': 15, 'languages': ['english', 'yoruba']
            },
        ]
        
        matches = worker_matcher.find_best_match(
            request.convert_features,
            workers,
            request.exclude_worker_ids
        )
        
        return WorkerMatchResponse(
            convert_id=request.convert_id,
            recommended_workers=[
                WorkerMatchScore(
                    worker_id=m.worker_id,
                    worker_name=m.worker_name,
                    match_score=m.match_score,
                    match_reasons=m.match_reasons,
                    capacity_available=m.capacity_available,
                    retention_rate=m.retention_rate,
                    specialty_match=m.specialty_match
                )
                for m in matches
            ],
            best_match=WorkerMatchScore(
                worker_id=matches[0].worker_id,
                worker_name=matches[0].worker_name,
                match_score=matches[0].match_score,
                match_reasons=matches[0].match_reasons,
                capacity_available=matches[0].capacity_available,
                retention_rate=matches[0].retention_rate,
                specialty_match=matches[0].specialty_match
            ) if matches else None,
            matching_factors=worker_matcher.MATCHING_WEIGHTS
        )
    except Exception as e:
        logger.error(f"Worker matching failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Recommendation Endpoints
@recommendation_router.post("/generate", response_model=RecommendationResponse)
async def generate_recommendations(request: RecommendationRequest):
    """Generate personalized recommendations"""
    try:
        # Simulate convert data if not provided
        convert_data = request.current_context or {
            'stage': 'in_follow_up',
            'health_score': 65,
            'health_score_trend': -2,
            'days_since_last_contact': 8,
            'personality_type': 'relational',
            'preferred_channel': 'whatsapp'
        }
        
        result = recommendation_engine.generate_recommendations(
            convert_data,
            request.current_context
        )
        
        return RecommendationResponse(
            convert_id=request.convert_id,
            recommendations=[
                Recommendation(
                    action_type=r.action_type,
                    priority=r.priority,
                    description=r.description,
                    expected_impact=r.expected_impact,
                    channel=r.channel,
                    timing=r.timing
                )
                for r in result['recommendations']
            ],
            overall_strategy=result['overall_strategy'],
            priority_order=result['priority_order']
        )
    except Exception as e:
        logger.error(f"Recommendation generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Message Generation Endpoints
@message_router.post("/generate", response_model=MessageGenerationResponse)
async def generate_message(request: MessageGenerationRequest):
    """Generate personalized message using AI"""
    try:
        # Simulated AI message generation
        messages = {
            'welcome': {
                'warm': "Hello {firstName}! 🙏 We're so glad you visited {churchName}. We'd love to stay connected and support you on your spiritual journey. Feel free to reach out anytime!",
                'professional': "Dear {firstName}, Thank you for visiting {churchName}. We appreciate your presence and look forward to welcoming you again.",
                'pastoral': "Dear {firstName}, It was a blessing to have you with us. May God's grace continue to guide your path. We're here for you.",
            },
            'follow_up': {
                'warm': "Hi {firstName}! We missed you at service and wanted to check in. Everything okay? We're here if you need anything! 💙",
                'professional': "Dear {firstName}, We noticed your absence at the last service. We hope all is well and look forward to seeing you soon.",
                'urgent': "Hi {firstName}, we've been trying to reach you. Please let us know if everything is okay. Your church family cares about you.",
            },
            'class_invite': {
                'warm': "Hey {firstName}! 📚 Our Foundation Class is starting soon and we'd love for you to join. It's a great way to learn more and connect!",
                'professional': "Dear {firstName}, We invite you to enroll in our Foundation Class beginning {classDate}. This program will help deepen your understanding.",
            }
        }
        
        message = messages.get(request.message_type, {}).get(
            request.tone, 
            "Hello {firstName}, we're thinking of you! 🙏"
        )
        
        # Simulate alternative versions
        alternatives = [
            message.replace("!", ".").replace("🙏", "").strip(),
            message.replace("Hello", "Hi").replace("Dear", "Hello")
        ]
        
        return MessageGenerationResponse(
            message=message,
            channel=request.channel,
            character_count=len(message),
            variables_used=['{firstName}', '{churchName}'],
            alternative_versions=alternatives[:2]
        )
    except Exception as e:
        logger.error(f"Message generation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Optimal Timing Endpoints
@timing_router.post("/calculate", response_model=OptimalTimingResponse)
async def calculate_optimal_timing(request: OptimalTimingRequest):
    """Calculate optimal contact timing for a convert"""
    try:
        # Simulated optimal timing calculation
        time_slots = [
            TimeSlot(
                day="Tuesday",
                time_range="2:00 PM - 4:00 PM",
                confidence=0.92,
                recommended_channel="whatsapp"
            ),
            TimeSlot(
                day="Thursday",
                time_range="10:00 AM - 12:00 PM",
                confidence=0.85,
                recommended_channel="phone"
            ),
            TimeSlot(
                day="Saturday",
                time_range="3:00 PM - 5:00 PM",
                confidence=0.78,
                recommended_channel="visit"
            ),
        ]
        
        return OptimalTimingResponse(
            convert_id=request.convert_id,
            best_time_slots=time_slots,
            timezone="Africa/Lagos",
            avoid_times=["Monday mornings", "Friday evenings"],
            channel_recommendations={
                "whatsapp": time_slots[0],
                "phone": time_slots[1]
            }
        )
    except Exception as e:
        logger.error(f"Timing calculation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
