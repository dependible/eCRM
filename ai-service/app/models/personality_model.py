"""
Personality Profiling Model

Uses K-means clustering to classify converts into personality types
for personalized engagement strategies.
"""
import numpy as np
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
import logging

logger = logging.getLogger(__name__)


class PersonalityType(str, Enum):
    RELATIONAL = "relational"
    ANALYTICAL = "analytical"
    ACTION_ORIENTED = "action_oriented"
    REFLECTIVE = "reflective"


@dataclass
class PersonalityProfile:
    personality_type: PersonalityType
    confidence: float
    trait_scores: Dict[str, float]
    communication_preferences: Dict[str, Any]
    optimal_channel: str
    optimal_contact_time: str
    engagement_strategies: List[str]


class PersonalityProfiler:
    """
    K-means based personality profiling for personalized engagement.
    
    Four personality clusters:
    1. Relational - Values personal connections, responds to warmth
    2. Analytical - Prefers structured information, detail-oriented
    3. Action-Oriented - Quick decision makers, prefer concise communication
    4. Reflective - Deep thinkers, appreciate spiritual depth
    """
    
    # Feature weights for personality clustering
    FEATURES = {
        'social_orientation': {
            'weight': 0.25,
            'description': 'Preference for social interaction and community'
        },
        'detail_preference': {
            'weight': 0.20,
            'description': 'Preference for detailed vs. summary information'
        },
        'decision_speed': {
            'weight': 0.15,
            'description': 'Speed of making decisions'
        },
        'spiritual_depth': {
            'weight': 0.15,
            'description': 'Interest in deep spiritual content'
        },
        'communication_frequency': {
            'weight': 0.10,
            'description': 'Preferred communication frequency'
        },
        'group_vs_individual': {
            'weight': 0.10,
            'description': 'Preference for group vs. one-on-one activities'
        },
        'response_time_pattern': {
            'weight': 0.05,
            'description': 'Typical response time to messages'
        }
    }
    
    # Personality type profiles
    PERSONALITY_PROFILES = {
        PersonalityType.RELATIONAL: {
            'description': 'Values personal connections and community. Responds well to warm, personal communication.',
            'characteristics': ['Empathetic', 'Community-oriented', 'Relationship-focused', 'Responsive to personal touch'],
            'communication_preferences': {
                'preferred_channels': ['phone', 'visit', 'whatsapp'],
                'message_style': 'warm and personal',
                'frequency': 'frequent',
                'group_preference': 'small groups'
            },
            'optimal_channel': 'Phone/Visit',
            'optimal_time': 'Evening',
            'engagement_strategies': [
                'Schedule personal visits for follow-ups',
                'Connect with a mentor or small group',
                'Use warm, conversational language in messages',
                'Invite to small group fellowship'
            ],
            'centroid': np.array([0.85, 0.45, 0.50, 0.55, 0.75, 0.70, 0.60])
        },
        PersonalityType.ANALYTICAL: {
            'description': 'Prefers structured, detailed information. Values logical explanations and clear pathways.',
            'characteristics': ['Detail-oriented', 'Structured thinking', 'Information-seeking', 'Decision by analysis'],
            'communication_preferences': {
                'preferred_channels': ['email', 'whatsapp'],
                'message_style': 'detailed and informative',
                'frequency': 'moderate',
                'group_preference': 'classes'
            },
            'optimal_channel': 'Email/WhatsApp',
            'optimal_time': 'Morning',
            'engagement_strategies': [
                'Send detailed class materials via email',
                'Provide clear growth pathway documents',
                'Use structured, organized communication',
                'Offer written resources and study materials'
            ],
            'centroid': np.array([0.42, 0.88, 0.65, 0.55, 0.50, 0.45, 0.70])
        },
        PersonalityType.ACTION_ORIENTED: {
            'description': 'Prefers quick, concise communication. Wants to know what to do and when.',
            'characteristics': ['Goal-driven', 'Time-conscious', 'Prefers brevity', 'Action-focused'],
            'communication_preferences': {
                'preferred_channels': ['sms', 'whatsapp'],
                'message_style': 'concise and actionable',
                'frequency': 'as needed',
                'group_preference': 'task-based'
            },
            'optimal_channel': 'SMS',
            'optimal_time': 'Afternoon',
            'engagement_strategies': [
                'Keep messages short and actionable',
                'Send SMS reminders for events',
                'Assign specific tasks and goals',
                'Provide clear next steps'
            ],
            'centroid': np.array([0.58, 0.52, 0.92, 0.38, 0.40, 0.55, 0.45])
        },
        PersonalityType.REFLECTIVE: {
            'description': 'Appreciates thoughtful, deep communication. Values meaning and spiritual depth.',
            'characteristics': ['Thoughtful', 'Spiritually inclined', 'Deep thinker', 'Values substance'],
            'communication_preferences': {
                'preferred_channels': ['whatsapp', 'email'],
                'message_style': 'thoughtful and deep',
                'frequency': 'moderate',
                'group_preference': 'intimate'
            },
            'optimal_channel': 'WhatsApp/Email',
            'optimal_time': 'Weekend',
            'engagement_strategies': [
                'Share devotionals and spiritual content',
                'Connect with prayer group',
                'Allow time for thoughtful responses',
                'Focus on meaningful conversations'
            ],
            'centroid': np.array([0.65, 0.48, 0.38, 0.90, 0.55, 0.60, 0.75])
        }
    }
    
    def __init__(self):
        self.kmeans = None
        self.scaler = None
    
    def predict(self, features: Dict[str, float]) -> PersonalityProfile:
        """
        Predict personality type from behavioral features.
        
        Args:
            features: Dictionary of feature values (0-1 scale)
            
        Returns:
            PersonalityProfile with type, confidence, and recommendations
        """
        # Extract feature vector
        feature_vector = self._extract_features(features)
        
        # Calculate similarity to each personality type
        similarities = self._calculate_similarities(feature_vector)
        
        # Get best match
        best_type = max(similarities.keys(), key=lambda k: similarities[k])
        confidence = similarities[best_type]
        
        # Get profile
        profile = self.PERSONALITY_PROFILES[best_type]
        
        # Calculate trait scores
        trait_scores = self._calculate_trait_scores(feature_vector, best_type)
        
        return PersonalityProfile(
            personality_type=best_type,
            confidence=confidence,
            trait_scores=trait_scores,
            communication_preferences=profile['communication_preferences'],
            optimal_channel=profile['optimal_channel'],
            optimal_contact_time=profile['optimal_time'],
            engagement_strategies=profile['engagement_strategies']
        )
    
    def _extract_features(self, data: Dict[str, float]) -> np.ndarray:
        """Extract feature vector from input data"""
        features = []
        for feature_name in self.FEATURES.keys():
            value = data.get(feature_name, 0.5)  # Default to neutral
            features.append(float(value))
        return np.array(features)
    
    def _calculate_similarities(self, feature_vector: np.ndarray) -> Dict[PersonalityType, float]:
        """Calculate cosine similarity to each personality centroid"""
        similarities = {}
        
        for p_type, profile in self.PERSONALITY_PROFILES.items():
            centroid = profile['centroid']
            
            # Cosine similarity
            dot_product = np.dot(feature_vector, centroid)
            norm_product = np.linalg.norm(feature_vector) * np.linalg.norm(centroid)
            
            if norm_product > 0:
                similarity = dot_product / norm_product
            else:
                similarity = 0.5
            
            similarities[p_type] = float(similarity)
        
        return similarities
    
    def _calculate_trait_scores(
        self, 
        feature_vector: np.ndarray, 
        personality_type: PersonalityType
    ) -> Dict[str, float]:
        """Calculate scores for key traits"""
        trait_names = ['Social', 'Analytical', 'Action', 'Reflective']
        
        # Calculate how much each trait is present
        trait_scores = {}
        
        # Social trait (based on social_orientation and group_preference)
        trait_scores['Social'] = (feature_vector[0] + feature_vector[5]) / 2 * 100
        
        # Analytical trait (based on detail_preference and decision_speed)
        trait_scores['Analytical'] = feature_vector[1] * 100
        
        # Action trait (based on decision_speed and action orientation)
        trait_scores['Action'] = feature_vector[2] * 100
        
        # Reflective trait (based on spiritual_depth and response_time)
        trait_scores['Reflective'] = (feature_vector[3] + feature_vector[6]) / 2 * 100
        
        return {k: round(v, 1) for k, v in trait_scores.items()}
    
    def get_features_from_behavior(self, behavior_data: Dict[str, Any]) -> Dict[str, float]:
        """
        Derive personality features from observed behavior.
        
        Args:
            behavior_data: Observed behavioral metrics
            
        Returns:
            Dictionary of derived features (0-1 scale)
        """
        features = {}
        
        # Social orientation from interaction patterns
        group_activities = behavior_data.get('group_activity_count', 0)
        personal_activities = behavior_data.get('personal_activity_count', 0)
        total = max(group_activities + personal_activities, 1)
        features['social_orientation'] = group_activities / total
        
        # Detail preference from message length preference
        avg_message_response_length = behavior_data.get('avg_response_length', 50)
        features['detail_preference'] = min(avg_message_response_length / 200, 1.0)
        
        # Decision speed from response time
        avg_response_hours = behavior_data.get('avg_response_time_hours', 24)
        features['decision_speed'] = max(0, 1 - (avg_response_hours / 72))
        
        # Spiritual depth from content engagement
        spiritual_content_engagement = behavior_data.get('spiritual_content_engagement', 0.5)
        features['spiritual_depth'] = spiritual_content_engagement
        
        # Communication frequency preference
        actual_frequency = behavior_data.get('messages_per_week', 2)
        features['communication_frequency'] = min(actual_frequency / 7, 1.0)
        
        # Group vs individual preference
        group_events_attended = behavior_data.get('group_events_attended', 0)
        individual_meetings = behavior_data.get('individual_meetings', 0)
        total_events = max(group_events_attended + individual_meetings, 1)
        features['group_vs_individual'] = group_events_attended / total_events
        
        # Response time pattern
        response_consistency = behavior_data.get('response_time_consistency', 0.5)
        features['response_time_pattern'] = response_consistency
        
        return features
