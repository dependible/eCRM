"""
Worker Matching Engine

AI-powered matching of converts to workers based on multiple factors.
"""
import numpy as np
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
import logging

logger = logging.getLogger(__name__)


@dataclass
class WorkerMatch:
    worker_id: str
    worker_name: str
    match_score: float
    match_reasons: List[str]
    capacity_available: int
    retention_rate: float
    specialty_match: bool


class WorkerMatchingEngine:
    """
    Smart worker-convert matching using multiple factors.
    
    Matching factors:
    1. Location proximity (geographic zone)
    2. Personality compatibility
    3. Worker expertise/specialty
    4. Current workload capacity
    5. Historical retention rate
    6. Language/cultural compatibility
    7. Time availability alignment
    """
    
    # Weights for matching factors
    MATCHING_WEIGHTS = {
        'location': 0.25,
        'personality': 0.20,
        'specialty': 0.20,
        'capacity': 0.15,
        'retention': 0.10,
        'language': 0.05,
        'availability': 0.05
    }
    
    # Worker specialties
    SPECIALTIES = {
        'new_convert_followup': ['new', 'first_timer'],
        'at_risk_intervention': ['at_risk', 'declining'],
        'class_enrollment': ['in_classes', 'class_dropout'],
        'mentorship': ['mentor', 'discipleship'],
        'fellowship': ['in_fellowship', 'community'],
        'crusade_followup': ['crusade', 'event'],
        'youth': ['youth', 'young_adult'],
        'family': ['family', 'married']
    }
    
    def __init__(self):
        pass
    
    def find_best_match(
        self,
        convert_features: Dict[str, Any],
        workers: List[Dict[str, Any]],
        exclude_worker_ids: Optional[List[str]] = None
    ) -> List[WorkerMatch]:
        """
        Find best worker matches for a convert.
        
        Args:
            convert_features: Convert attributes and needs
            workers: List of available workers with their attributes
            exclude_worker_ids: Workers to exclude from matching
            
        Returns:
            List of WorkerMatch objects sorted by match score
        """
        exclude_worker_ids = exclude_worker_ids or []
        matches = []
        
        for worker in workers:
            if worker['id'] in exclude_worker_ids:
                continue
            
            match_score, match_reasons = self._calculate_match_score(
                convert_features, 
                worker
            )
            
            # Only include workers with reasonable capacity
            capacity = worker.get('capacity', 30) - worker.get('current_load', 0)
            if capacity <= 0:
                continue
            
            matches.append(WorkerMatch(
                worker_id=worker['id'],
                worker_name=worker.get('name', 'Unknown'),
                match_score=match_score,
                match_reasons=match_reasons,
                capacity_available=capacity,
                retention_rate=worker.get('retention_rate', 0.75),
                specialty_match=self._check_specialty_match(convert_features, worker)
            ))
        
        # Sort by match score (descending)
        matches.sort(key=lambda x: x.match_score, reverse=True)
        
        return matches
    
    def _calculate_match_score(
        self,
        convert: Dict[str, Any],
        worker: Dict[str, Any]
    ) -> tuple[float, List[str]]:
        """Calculate overall match score and reasons"""
        scores = {}
        reasons = []
        
        # Location match
        location_score = self._score_location(convert, worker)
        scores['location'] = location_score
        if location_score >= 0.8:
            reasons.append("Same zone as convert")
        elif location_score >= 0.5:
            reasons.append("Nearby zone")
        
        # Personality match
        personality_score = self._score_personality(convert, worker)
        scores['personality'] = personality_score
        if personality_score >= 0.8:
            reasons.append("Compatible personality style")
        
        # Specialty match
        specialty_score = self._score_specialty(convert, worker)
        scores['specialty'] = specialty_score
        if specialty_score >= 0.8:
            reasons.append("Specialty matches convert needs")
        elif specialty_score >= 0.5:
            reasons.append("Relevant experience")
        
        # Capacity score
        capacity_score = self._score_capacity(worker)
        scores['capacity'] = capacity_score
        if capacity_score >= 0.7:
            reasons.append("Good capacity available")
        
        # Retention score
        retention_score = self._score_retention(worker)
        scores['retention'] = retention_score
        if retention_score >= 0.85:
            reasons.append("Excellent retention rate")
        
        # Language match
        language_score = self._score_language(convert, worker)
        scores['language'] = language_score
        if language_score < 1.0:
            reasons.append("Language compatible")
        
        # Availability match
        availability_score = self._score_availability(convert, worker)
        scores['availability'] = availability_score
        
        # Calculate weighted total
        total_score = sum(
            scores[factor] * self.MATCHING_WEIGHTS[factor]
            for factor in self.MATCHING_WEIGHTS
        )
        
        return round(total_score * 100, 1), reasons
    
    def _score_location(self, convert: Dict, worker: Dict) -> float:
        """Score location compatibility"""
        convert_zone = convert.get('zone', '').lower()
        worker_zones = [z.lower() for z in worker.get('zones', [])]
        
        if not convert_zone or not worker_zones:
            return 0.5  # Neutral if unknown
        
        if convert_zone in worker_zones:
            return 1.0
        
        # Check for nearby zones (simplified)
        return 0.3
    
    def _score_personality(self, convert: Dict, worker: Dict) -> float:
        """Score personality compatibility"""
        convert_personality = convert.get('personality_type', 'relational')
        worker_personality = worker.get('personality_type', 'relational')
        
        # Compatibility matrix
        compatibility = {
            ('relational', 'relational'): 1.0,
            ('relational', 'reflective'): 0.85,
            ('relational', 'analytical'): 0.7,
            ('relational', 'action_oriented'): 0.75,
            ('analytical', 'analytical'): 1.0,
            ('analytical', 'action_oriented'): 0.85,
            ('analytical', 'reflective'): 0.8,
            ('analytical', 'relational'): 0.7,
            ('action_oriented', 'action_oriented'): 1.0,
            ('action_oriented', 'analytical'): 0.85,
            ('action_oriented', 'relational'): 0.7,
            ('action_oriented', 'reflective'): 0.65,
            ('reflective', 'reflective'): 1.0,
            ('reflective', 'relational'): 0.85,
            ('reflective', 'analytical'): 0.8,
            ('reflective', 'action_oriented'): 0.65,
        }
        
        key = (convert_personality, worker_personality)
        return compatibility.get(key, 0.7)
    
    def _score_specialty(self, convert: Dict, worker: Dict) -> float:
        """Score specialty match"""
        convert_needs = []
        
        # Determine convert needs based on stage and health
        stage = convert.get('stage', '').lower()
        health = convert.get('health_score', 50)
        
        if stage in ['new', 'first_timer']:
            convert_needs.append('new_convert_followup')
        if health < 50:
            convert_needs.append('at_risk_intervention')
        if 'class' in stage:
            convert_needs.append('class_enrollment')
        
        worker_specialties = worker.get('specialties', [])
        
        if not convert_needs:
            return 0.5
        
        # Calculate match
        matches = sum(1 for need in convert_needs if need in worker_specialties)
        return matches / len(convert_needs)
    
    def _score_capacity(self, worker: Dict) -> float:
        """Score based on available capacity"""
        capacity = worker.get('capacity', 30)
        current_load = worker.get('current_load', 0)
        available = capacity - current_load
        
        if available <= 0:
            return 0.0
        elif available >= 10:
            return 1.0
        elif available >= 5:
            return 0.7
        else:
            return 0.4
    
    def _score_retention(self, worker: Dict) -> float:
        """Score based on historical retention rate"""
        retention_rate = worker.get('retention_rate', 0.75)
        return min(retention_rate / 0.9, 1.0)  # Normalize to 90% as max
    
    def _score_language(self, convert: Dict, worker: Dict) -> float:
        """Score language compatibility"""
        convert_lang = convert.get('preferred_language', 'english')
        worker_langs = worker.get('languages', ['english'])
        
        if convert_lang in worker_langs:
            return 1.0
        return 0.5
    
    def _score_availability(self, convert: Dict, worker: Dict) -> float:
        """Score availability alignment"""
        # Simplified - could be more complex with schedules
        convert_pref_time = convert.get('preferred_contact_time', 'evening')
        worker_avail = worker.get('availability', ['morning', 'afternoon', 'evening'])
        
        if convert_pref_time in worker_avail:
            return 1.0
        return 0.6
    
    def _check_specialty_match(self, convert: Dict, worker: Dict) -> bool:
        """Check if worker has specialty matching convert needs"""
        stage = convert.get('stage', '').lower()
        health = convert.get('health_score', 50)
        
        worker_specialties = worker.get('specialties', [])
        
        if stage == 'new' and 'new_convert_followup' in worker_specialties:
            return True
        if health < 50 and 'at_risk_intervention' in worker_specialties:
            return True
        if 'class' in stage and 'class_enrollment' in worker_specialties:
            return True
        
        return False
