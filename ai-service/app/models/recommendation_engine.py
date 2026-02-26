"""
Recommendation Engine

Generates personalized recommendations for converts.
"""
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from enum import Enum
import logging

logger = logging.getLogger(__name__)


class ActionType(str, Enum):
    CALL = "call"
    VISIT = "visit"
    MESSAGE = "message"
    CLASS_INVITE = "class_invite"
    FELLOWSHIP_INVITE = "fellowship_invite"
    MENTOR_ASSIGN = "mentor_assign"
    MILESTONE_CELEBRATE = "milestone_celebrate"
    PRAYER_REQUEST = "prayer_request"
    STAGE_PROGRESS = "stage_progress"
    ALERT_ESCALATE = "alert_escalate"


@dataclass
class Recommendation:
    action_type: str
    priority: int  # 1 = highest
    description: str
    expected_impact: str
    channel: Optional[str]
    timing: Optional[str]


class RecommendationEngine:
    """
    AI-powered recommendation engine for next best actions.
    
    Generates recommendations based on:
    - Current health score and trend
    - Stage in lifecycle
    - Recent interactions
    - Upcoming events
    - Personality type
    - Time since last meaningful contact
    """
    
    # Recommendation templates by scenario
    RECOMMENDATIONS = {
        'new_convert': [
            {
                'action_type': 'call',
                'priority': 1,
                'description': 'Welcome call within 24 hours of first visit',
                'expected_impact': '5x more likely to return',
                'channel': 'phone',
                'timing': 'within 24 hours'
            },
            {
                'action_type': 'message',
                'priority': 2,
                'description': 'Send welcome message with service details',
                'expected_impact': 'Improved engagement',
                'channel': 'whatsapp',
                'timing': 'within 4 hours'
            },
            {
                'action_type': 'class_invite',
                'priority': 3,
                'description': 'Invite to upcoming foundation class',
                'expected_impact': 'Establishes growth pathway',
                'channel': 'whatsapp',
                'timing': 'within 48 hours'
            }
        ],
        'at_risk': [
            {
                'action_type': 'call',
                'priority': 1,
                'description': 'Immediate follow-up call to understand situation',
                'expected_impact': '30% recovery rate when contacted within 24h',
                'channel': 'phone',
                'timing': 'immediately'
            },
            {
                'action_type': 'visit',
                'priority': 2,
                'description': 'Schedule home visit for personal connection',
                'expected_impact': '45% recovery rate',
                'channel': 'in_person',
                'timing': 'within 3 days'
            },
            {
                'action_type': 'mentor_assign',
                'priority': 3,
                'description': 'Assign mentor for ongoing support',
                'expected_impact': 'Long-term stability',
                'channel': None,
                'timing': 'within 1 week'
            }
        ],
        'inactive': [
            {
                'action_type': 'message',
                'priority': 1,
                'description': 'Send personalized "we miss you" message',
                'expected_impact': '15% re-engagement rate',
                'channel': 'whatsapp',
                'timing': 'immediately'
            },
            {
                'action_type': 'call',
                'priority': 2,
                'description': 'Personal call from assigned worker',
                'expected_impact': '25% re-engagement rate',
                'channel': 'phone',
                'timing': 'within 48 hours'
            }
        ],
        'progressing': [
            {
                'action_type': 'milestone_celebrate',
                'priority': 1,
                'description': 'Acknowledge progress milestone',
                'expected_impact': 'Reinforces positive behavior',
                'channel': 'whatsapp',
                'timing': 'immediately'
            },
            {
                'action_type': 'fellowship_invite',
                'priority': 2,
                'description': 'Invite to house fellowship group',
                'expected_impact': 'Deeper community integration',
                'channel': 'whatsapp',
                'timing': 'within 1 week'
            }
        ],
        'established': [
            {
                'action_type': 'mentor_assign',
                'priority': 1,
                'description': 'Consider for mentorship role',
                'expected_impact': 'Leadership development',
                'channel': None,
                'timing': 'within 2 weeks'
            },
            {
                'action_type': 'class_invite',
                'priority': 2,
                'description': 'Invite to leadership training',
                'expected_impact': 'Equips for service',
                'channel': 'whatsapp',
                'timing': 'next session'
            }
        ],
        'no_contact': [
            {
                'action_type': 'call',
                'priority': 1,
                'description': 'Reach out - no recent contact detected',
                'expected_impact': 'Maintains connection',
                'channel': 'phone',
                'timing': 'today'
            },
            {
                'action_type': 'message',
                'priority': 2,
                'description': 'Send check-in message',
                'expected_impact': 'Shows care and concern',
                'channel': 'whatsapp',
                'timing': 'today'
            }
        ]
    }
    
    def __init__(self):
        pass
    
    def generate_recommendations(
        self,
        convert_data: Dict[str, Any],
        context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Generate personalized recommendations for a convert.
        
        Args:
            convert_data: Convert attributes including health, stage, interactions
            context: Additional context (upcoming events, worker availability, etc.)
            
        Returns:
            Dictionary with recommendations and overall strategy
        """
        # Determine scenarios
        scenarios = self._identify_scenarios(convert_data)
        
        # Get base recommendations
        recommendations = []
        seen_actions = set()
        
        for scenario in scenarios:
            for rec in self.RECOMMENDATIONS.get(scenario, []):
                key = rec['action_type']
                if key not in seen_actions:
                    seen_actions.add(key)
                    recommendations.append(Recommendation(
                        action_type=rec['action_type'],
                        priority=rec['priority'] + len(recommendations) // 3,
                        description=rec['description'],
                        expected_impact=rec['expected_impact'],
                        channel=rec.get('channel'),
                        timing=rec.get('timing')
                    ))
        
        # Personalize based on personality type
        recommendations = self._personalize_recommendations(
            recommendations, 
            convert_data
        )
        
        # Sort by priority
        recommendations.sort(key=lambda x: x.priority)
        
        # Generate overall strategy
        strategy = self._generate_strategy(convert_data, scenarios)
        
        # Create priority order
        priority_order = [r.action_type for r in recommendations[:5]]
        
        return {
            'recommendations': recommendations[:10],  # Top 10
            'overall_strategy': strategy,
            'priority_order': priority_order
        }
    
    def _identify_scenarios(self, convert: Dict) -> List[str]:
        """Identify applicable scenarios for the convert"""
        scenarios = []
        
        stage = convert.get('stage', '').lower()
        health = convert.get('health_score', 50)
        days_since_contact = convert.get('days_since_last_contact', 0)
        health_trend = convert.get('health_score_trend', 0)
        
        # Stage-based scenarios
        if stage in ['new', 'first_timer']:
            scenarios.append('new_convert')
        elif stage == 'inactive':
            scenarios.append('inactive')
        elif stage == 'established':
            scenarios.append('established')
        
        # Health-based scenarios
        if health < 50 or health_trend < -5:
            scenarios.append('at_risk')
        elif health_trend > 5:
            scenarios.append('progressing')
        
        # Contact-based scenarios
        if days_since_contact > 14:
            scenarios.append('no_contact')
        
        # Default to progressing if no other scenarios
        if not scenarios:
            scenarios.append('progressing')
        
        return scenarios
    
    def _personalize_recommendations(
        self,
        recommendations: List[Recommendation],
        convert: Dict
    ) -> List[Recommendation]:
        """Personalize recommendations based on convert attributes"""
        personality = convert.get('personality_type', 'relational')
        preferred_channel = convert.get('preferred_channel', 'whatsapp')
        
        personalized = []
        
        for rec in recommendations:
            # Adjust channel based on preference
            if rec.channel is None:
                rec.channel = preferred_channel
            elif personality == 'relational' and rec.action_type not in ['call', 'visit']:
                # Relational types prefer personal contact
                if rec.channel in ['sms', 'email']:
                    rec.channel = 'whatsapp'
            elif personality == 'analytical':
                # Analytical types prefer detailed written communication
                if rec.action_type == 'message':
                    rec.channel = 'email'
            elif personality == 'action_oriented':
                # Action-oriented prefer quick channels
                if rec.action_type == 'message':
                    rec.channel = 'sms'
            
            # Adjust timing based on optimal contact time
            optimal_time = convert.get('optimal_contact_time')
            if optimal_time and rec.timing == 'today':
                rec.timing = f"today at {optimal_time}"
            
            personalized.append(rec)
        
        return personalized
    
    def _generate_strategy(
        self, 
        convert: Dict, 
        scenarios: List[str]
    ) -> str:
        """Generate overall engagement strategy"""
        health = convert.get('health_score', 50)
        stage = convert.get('stage', 'unknown')
        
        if 'at_risk' in scenarios:
            return "Priority intervention needed. Focus on understanding the root cause of disengagement and providing personal support."
        elif 'new_convert' in scenarios:
            return "Onboarding phase. Establish personal connection, communicate church values, and integrate into community activities."
        elif 'inactive' in scenarios:
            return "Re-engagement phase. Reach out with care and concern, address any barriers to attendance, invite to special events."
        elif 'progressing' in scenarios:
            return "Growth phase. Continue positive momentum, introduce deeper spiritual content, prepare for next milestone."
        elif 'established' in scenarios:
            return "Leadership development phase. Consider for mentorship roles, leadership training, and serving opportunities."
        else:
            return "Maintenance phase. Regular check-ins, continued spiritual growth support, and community integration."
