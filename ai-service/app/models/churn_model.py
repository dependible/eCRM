"""
Churn Prediction Model

Uses XGBoost with survival analysis for predicting convert disengagement.
"""
import numpy as np
import pandas as pd
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
import joblib
from pathlib import Path
import logging

logger = logging.getLogger(__name__)


@dataclass
class ChurnFeatures:
    """Feature set for churn prediction"""
    attendance_rate: float  # % of last 4 services attended
    communication_response_rate: float  # Response rate to messages
    days_since_last_contact: int
    health_score_trend: float  # Trend over last 30 days
    health_score_current: int
    class_enrollment_status: int  # 0=not enrolled, 1=enrolled, 2=completed
    class_attendance_rate: float
    fellowship_attendance_rate: float
    milestone_count: int
    stage_progress_velocity: float  # How fast moving through stages
    days_since_first_visit: int
    interaction_count: int
    sentiment_avg: float
    source_type: int  # Encoded source type


class ChurnPredictionModel:
    """
    XGBoost-based churn prediction model with survival analysis.
    
    Features:
    - Predicts probability of churn within 30 days
    - Estimates time-to-churn
    - Identifies contributing factors
    - Provides actionable recommendations
    """
    
    FEATURE_NAMES = [
        'attendance_rate',
        'communication_response_rate', 
        'days_since_last_contact',
        'health_score_trend',
        'health_score_current',
        'class_enrollment_status',
        'class_attendance_rate',
        'fellowship_attendance_rate',
        'milestone_count',
        'stage_progress_velocity',
        'days_since_first_visit',
        'interaction_count',
        'sentiment_avg',
        'source_type',
    ]
    
    def __init__(self, model_path: Optional[str] = None):
        self.model = None
        self.feature_importance = None
        self.model_path = model_path or "./models/churn_model.joblib"
        self._load_model()
    
    def _load_model(self):
        """Load pre-trained model if exists"""
        path = Path(self.model_path)
        if path.exists():
            try:
                self.model = joblib.load(path)
                self.feature_importance = dict(zip(
                    self.FEATURE_NAMES,
                    self.model.feature_importances_
                ))
                logger.info(f"Loaded churn model from {path}")
            except Exception as e:
                logger.warning(f"Failed to load model: {e}")
                self._initialize_default_model()
        else:
            self._initialize_default_model()
    
    def _initialize_default_model(self):
        """Initialize with a rule-based model as fallback"""
        logger.info("Using rule-based churn prediction")
        self.model = None
        self.feature_importance = {
            'attendance_rate': 0.20,
            'communication_response_rate': 0.18,
            'days_since_last_contact': 0.15,
            'health_score_trend': 0.12,
            'health_score_current': 0.10,
            'class_enrollment_status': 0.08,
            'class_attendance_rate': 0.05,
            'fellowship_attendance_rate': 0.04,
            'milestone_count': 0.03,
            'stage_progress_velocity': 0.02,
            'days_since_first_visit': 0.01,
            'interaction_count': 0.01,
            'sentiment_avg': 0.01,
            'source_type': 0.00,
        }
    
    def predict(self, features: Dict[str, Any]) -> Dict[str, Any]:
        """
        Predict churn probability for a convert.
        
        Args:
            features: Dictionary of feature values
            
        Returns:
            Dictionary with prediction results
        """
        # Extract and validate features
        feature_vector = self._extract_features(features)
        
        if self.model is not None:
            # Use ML model
            prob = self.model.predict_proba([feature_vector])[0][1]
        else:
            # Use rule-based prediction
            prob = self._rule_based_prediction(features)
        
        # Calculate contributing factors
        contributing_factors = self._calculate_factors(features)
        
        # Estimate time to churn
        time_to_churn = self._estimate_time_to_churn(prob, features)
        
        # Determine risk level
        risk_level = self._get_risk_level(prob)
        
        # Generate recommendations
        recommendations = self._generate_recommendations(features, contributing_factors)
        
        return {
            'churn_probability': float(prob),
            'time_to_churn_days': time_to_churn,
            'contributing_factors': contributing_factors,
            'risk_level': risk_level,
            'recommendations': recommendations,
        }
    
    def _extract_features(self, data: Dict[str, Any]) -> np.ndarray:
        """Extract features in correct order"""
        features = []
        for name in self.FEATURE_NAMES:
            value = data.get(name, 0)
            features.append(float(value))
        return np.array(features)
    
    def _rule_based_prediction(self, features: Dict[str, Any]) -> float:
        """Calculate churn probability using weighted rules"""
        score = 0.0
        
        # Attendance factor (25% weight)
        attendance = features.get('attendance_rate', 0)
        if attendance < 25:
            score += 0.25
        elif attendance < 50:
            score += 0.15
        elif attendance < 75:
            score += 0.05
        
        # Days since last contact (20% weight)
        days = features.get('days_since_last_contact', 0)
        if days > 30:
            score += 0.20
        elif days > 14:
            score += 0.15
        elif days > 7:
            score += 0.08
        
        # Health score trend (20% weight)
        trend = features.get('health_score_trend', 0)
        if trend < -10:
            score += 0.20
        elif trend < -5:
            score += 0.12
        elif trend < 0:
            score += 0.05
        
        # Current health score (15% weight)
        health = features.get('health_score_current', 50)
        if health < 40:
            score += 0.15
        elif health < 60:
            score += 0.10
        elif health < 70:
            score += 0.05
        
        # Communication response rate (20% weight)
        response_rate = features.get('communication_response_rate', 0)
        if response_rate < 20:
            score += 0.20
        elif response_rate < 40:
            score += 0.12
        elif response_rate < 60:
            score += 0.05
        
        return min(score, 1.0)
    
    def _calculate_factors(self, features: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Identify top contributing factors to churn risk"""
        factors = []
        
        # Check attendance
        attendance = features.get('attendance_rate', 0)
        if attendance < 50:
            factors.append({
                'factor': 'Low Attendance',
                'value': f'{attendance}%',
                'impact': 'high' if attendance < 25 else 'medium',
                'description': 'Convert has attended fewer than half of recent services'
            })
        
        # Check contact recency
        days = features.get('days_since_last_contact', 0)
        if days > 14:
            factors.append({
                'factor': 'No Recent Contact',
                'value': f'{days} days',
                'impact': 'high' if days > 21 else 'medium',
                'description': 'No meaningful contact in over 2 weeks'
            })
        
        # Check health trend
        trend = features.get('health_score_trend', 0)
        if trend < -5:
            factors.append({
                'factor': 'Declining Health Score',
                'value': f'{trend:+.1f} trend',
                'impact': 'high' if trend < -10 else 'medium',
                'description': 'Health score has been decreasing'
            })
        
        # Check communication
        response_rate = features.get('communication_response_rate', 0)
        if response_rate < 40:
            factors.append({
                'factor': 'Low Communication Response',
                'value': f'{response_rate}% response rate',
                'impact': 'medium',
                'description': 'Convert is not responding to messages'
            })
        
        return factors[:5]  # Return top 5 factors
    
    def _estimate_time_to_churn(self, probability: float, features: Dict[str, Any]) -> int:
        """Estimate days until churn based on probability and current state"""
        if probability < 0.3:
            return None  # Not at significant risk
        
        # Base estimate inversely related to probability
        base_days = int(30 * (1 - probability) + 7)
        
        # Adjust based on current engagement
        health = features.get('health_score_current', 50)
        if health < 40:
            base_days = min(base_days, 14)
        
        days_since_contact = features.get('days_since_last_contact', 0)
        if days_since_contact > 21:
            base_days = min(base_days, 7)
        
        return max(base_days, 3)
    
    def _get_risk_level(self, probability: float) -> str:
        """Categorize risk level"""
        if probability >= 0.8:
            return 'critical'
        elif probability >= 0.6:
            return 'high'
        elif probability >= 0.4:
            return 'medium'
        elif probability >= 0.2:
            return 'low'
        return 'minimal'
    
    def _generate_recommendations(
        self, 
        features: Dict[str, Any], 
        factors: List[Dict[str, Any]]
    ) -> List[str]:
        """Generate actionable recommendations"""
        recommendations = []
        
        # Based on identified factors
        for factor in factors:
            if factor['factor'] == 'No Recent Contact':
                recommendations.append(
                    "Schedule immediate phone call or home visit within 24 hours"
                )
            elif factor['factor'] == 'Low Attendance':
                recommendations.append(
                    "Send personalized invitation to next service with transport assistance"
                )
            elif factor['factor'] == 'Declining Health Score':
                recommendations.append(
                    "Assign mentor for regular check-ins and spiritual support"
                )
            elif factor['factor'] == 'Low Communication Response':
                recommendations.append(
                    "Try alternative communication channel (WhatsApp if SMS failed)"
                )
        
        # Add general recommendations based on stage
        health = features.get('health_score_current', 50)
        if health < 50:
            recommendations.insert(0, "Flag for priority follow-up by team leader")
        
        return recommendations[:5]  # Limit to top 5
    
    def train(self, X: np.ndarray, y: np.ndarray):
        """Train the model on historical data"""
        import xgboost as xgb
        
        self.model = xgb.XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            use_label_encoder=False,
            eval_metric='logloss'
        )
        
        self.model.fit(X, y)
        self.feature_importance = dict(zip(
            self.FEATURE_NAMES,
            self.model.feature_importances_
        ))
        
        # Save model
        Path(self.model_path).parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.model, self.model_path)
        logger.info(f"Model saved to {self.model_path}")
