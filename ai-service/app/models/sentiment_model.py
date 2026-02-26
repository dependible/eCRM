"""
Sentiment Analysis Pipeline

Analyzes text for sentiment, emotion tags, and urgency flags.
"""
import re
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from enum import Enum
import logging

logger = logging.getLogger(__name__)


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


@dataclass
class SentimentResult:
    score: float  # -1 to +1
    label: SentimentLabel
    emotion_tags: List[str]
    urgency_flag: bool
    urgency_level: Optional[UrgencyLevel]
    confidence: float


class SentimentAnalyzer:
    """
    Multi-level sentiment analysis pipeline.
    
    Features:
    - Sentiment scoring (-1 to +1)
    - Emotion tag detection
    - Urgency flag for distressed content
    - Support for religious/spiritual context
    """
    
    # Positive indicators (spiritual/religious context)
    POSITIVE_PATTERNS = [
        r'\b(blessed|grateful|thankful|joy|peace|happy|excited|wonderful|amazing|great)\b',
        r'\b(love|amazing|awesome|fantastic|excellent|good|better|improved)\b',
        r'\b(growing|learning|excited|looking forward|can\'t wait|appreciate)\b',
        r'\b(praise|glory|hallelujah|amen|testimony|miracle)\b',
        r'\b(thank you|thanks|god bless|bless you)\b',
    ]
    
    # Negative indicators
    NEGATIVE_PATTERNS = [
        r'\b(sad|unhappy|disappointed|frustrated|angry|upset|hurt|worried)\b',
        r'\b(problem|issue|difficult|struggle|challenge|hard|tough)\b',
        r'\b(can\'t|cannot|won\'t|don\'t want|not able|impossible)\b',
        r'\b(stopped|quit|leaving|won\'t be|not coming)\b',
    ]
    
    # Distress indicators (need immediate attention)
    DISTRESS_PATTERNS = [
        r'\b(help|emergency|urgent|crisis|desperate|hopeless|suicide|kill myself)\b',
        r'\b(depressed|depression|anxiety|anxious|panic|scared|afraid)\b',
        r'\b(abuse|abused|violence|danger|unsafe|threatened)\b',
        r'\b(alone|lonely|abandoned|nobody|no one cares|forgotten)\b',
        r'\b(lost|losing faith|doubt|questioning|confused about god)\b',
        r'\b(sick|ill|hospital|dying|death|died|funeral)\b',
    ]
    
    # Urgency indicators
    URGENCY_PATTERNS = [
        r'\b(urgent|immediately|asap|right away|emergency|now|today)\b',
        r'\b(need to talk|need help|please call|please respond)\b',
        r'\b(before it\'s too late|running out of time|last chance)\b',
    ]
    
    # Emotion tags mapping
    EMOTION_PATTERNS = {
        'joy': [r'\b(happy|joy|excited|thrilled|blessed|grateful|thankful)\b'],
        'peace': [r'\b(peace|calm|serene|content|at peace|rested)\b'],
        'hope': [r'\b(hopeful|optimistic|looking forward|expecting|believing)\b'],
        'love': [r'\b(love|loved|loving|caring|affection|cherish)\b'],
        'sadness': [r'\b(sad|unhappy|down|blue|depressed|melancholy)\b'],
        'fear': [r'\b(afraid|scared|worried|anxious|fear|nervous|terrified)\b'],
        'anger': [r'\b(angry|mad|furious|frustrated|annoyed|irritated)\b'],
        'confusion': [r'\b(confused|lost|uncertain|don\'t understand|unclear)\b'],
        'gratitude': [r'\b(thank you|thanks|grateful|appreciate|blessed)\b'],
        'faith': [r'\b(faith|believe|trust god|prayer|praying|miracle)\b'],
    }
    
    def __init__(self, use_transformers: bool = False):
        """
        Initialize sentiment analyzer.
        
        Args:
            use_transformers: Whether to use transformer models (requires torch)
        """
        self.use_transformers = use_transformers
        self.classifier = None
        
        if use_transformers:
            self._load_transformer_model()
    
    def _load_transformer_model(self):
        """Load transformer-based sentiment model"""
        try:
            from transformers import pipeline
            self.classifier = pipeline(
                "sentiment-analysis",
                model="distilbert-base-uncased-finetuned-sst-2-english",
                return_all_scores=True
            )
            logger.info("Loaded transformer sentiment model")
        except Exception as e:
            logger.warning(f"Failed to load transformer model: {e}")
            self.use_transformers = False
    
    def analyze(self, text: str, context: Optional[Dict[str, Any]] = None) -> SentimentResult:
        """
        Analyze sentiment of text.
        
        Args:
            text: Text to analyze
            context: Optional context (convert history, relationship, etc.)
            
        Returns:
            SentimentResult with score, label, emotions, and urgency
        """
        text_lower = text.lower()
        
        # Check for distress first (highest priority)
        distress_matches = self._count_pattern_matches(text_lower, self.DISTRESS_PATTERNS)
        urgency_matches = self._count_pattern_matches(text_lower, self.URGENCY_PATTERNS)
        
        # Calculate base sentiment score
        if self.use_transformers and self.classifier:
            score = self._transformer_sentiment(text)
        else:
            score = self._rule_based_sentiment(text_lower)
        
        # Adjust for distress
        if distress_matches > 0:
            score = min(score, -0.5)
        
        # Determine label
        label = self._get_sentiment_label(score, distress_matches)
        
        # Detect emotions
        emotion_tags = self._detect_emotions(text_lower)
        
        # Determine urgency
        urgency_flag, urgency_level = self._determine_urgency(
            distress_matches, 
            urgency_matches, 
            score
        )
        
        # Calculate confidence
        confidence = self._calculate_confidence(text, score, distress_matches)
        
        return SentimentResult(
            score=score,
            label=label,
            emotion_tags=emotion_tags,
            urgency_flag=urgency_flag,
            urgency_level=urgency_level,
            confidence=confidence
        )
    
    def _count_pattern_matches(self, text: str, patterns: List[str]) -> int:
        """Count how many patterns match in text"""
        matches = 0
        for pattern in patterns:
            if re.search(pattern, text, re.IGNORECASE):
                matches += 1
        return matches
    
    def _rule_based_sentiment(self, text: str) -> float:
        """Calculate sentiment score using rule-based approach"""
        positive_matches = self._count_pattern_matches(text, self.POSITIVE_PATTERNS)
        negative_matches = self._count_pattern_matches(text, self.NEGATIVE_PATTERNS)
        distress_matches = self._count_pattern_matches(text, self.DISTRESS_PATTERNS)
        
        # Base score from positive/negative balance
        total = positive_matches + negative_matches + distress_matches
        if total == 0:
            return 0.0
        
        # Calculate weighted score
        positive_weight = positive_matches / max(total, 1)
        negative_weight = (negative_matches + distress_matches * 2) / max(total, 1)
        
        score = positive_weight - negative_weight
        
        # Normalize to -1 to +1 range
        return max(-1.0, min(1.0, score))
    
    def _transformer_sentiment(self, text: str) -> float:
        """Get sentiment score from transformer model"""
        try:
            results = self.classifier(text)[0]
            for result in results:
                if result['label'] == 'POSITIVE':
                    positive_score = result['score']
                else:
                    negative_score = result['score']
            
            # Convert to -1 to +1 scale
            return positive_score - negative_score
        except Exception as e:
            logger.warning(f"Transformer inference failed: {e}")
            return self._rule_based_sentiment(text.lower())
    
    def _get_sentiment_label(self, score: float, distress_matches: int) -> SentimentLabel:
        """Determine sentiment label from score"""
        if distress_matches > 0:
            return SentimentLabel.DISTRESSED
        
        if score >= 0.3:
            return SentimentLabel.POSITIVE
        elif score <= -0.3:
            return SentimentLabel.NEGATIVE
        return SentimentLabel.NEUTRAL
    
    def _detect_emotions(self, text: str) -> List[str]:
        """Detect emotion tags in text"""
        emotions = []
        for emotion, patterns in self.EMOTION_PATTERNS.items():
            for pattern in patterns:
                if re.search(pattern, text, re.IGNORECASE):
                    emotions.append(emotion)
                    break
        return emotions[:5]  # Limit to top 5
    
    def _determine_urgency(
        self, 
        distress_matches: int, 
        urgency_matches: int,
        score: float
    ) -> Tuple[bool, Optional[UrgencyLevel]]:
        """Determine if message needs urgent attention"""
        if distress_matches >= 2 or (distress_matches >= 1 and urgency_matches >= 1):
            return True, UrgencyLevel.CRITICAL
        elif distress_matches >= 1:
            return True, UrgencyLevel.HIGH
        elif urgency_matches >= 2:
            return True, UrgencyLevel.MEDIUM
        elif urgency_matches >= 1 or score <= -0.5:
            return True, UrgencyLevel.LOW
        return False, None
    
    def _calculate_confidence(
        self, 
        text: str, 
        score: float, 
        distress_matches: int
    ) -> float:
        """Calculate confidence in the sentiment prediction"""
        # Base confidence on text length and pattern matches
        text_length = len(text.split())
        length_factor = min(text_length / 20, 1.0)  # More words = higher confidence
        
        # Pattern match confidence
        pattern_confidence = min(0.5 + distress_matches * 0.1, 1.0)
        
        # Score extremity confidence (more extreme scores are more confident)
        score_confidence = 0.5 + abs(score) * 0.5
        
        # Combine factors
        confidence = (length_factor * 0.3 + pattern_confidence * 0.3 + score_confidence * 0.4)
        
        return round(min(confidence, 1.0), 2)
    
    def analyze_batch(self, texts: List[str]) -> List[SentimentResult]:
        """Analyze multiple texts"""
        return [self.analyze(text) for text in texts]
