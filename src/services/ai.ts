/**
 * AI Service
 * Churn prediction, sentiment analysis, and recommendations
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface ChurnPrediction {
  probability: number // 0-1
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  contributingFactors: Array<{
    factor: string
    impact: number
    description: string
  }>
  timeToChurn?: number // Estimated days until churn
}

export interface SentimentResult {
  score: number // -1 to +1
  label: 'negative' | 'neutral' | 'positive'
  emotions: Array<{
    emotion: string
    score: number
  }>
  urgency: boolean
}

export interface Recommendation {
  type: 'contact' | 'task' | 'escalate' | 'celebrate' | 'nurture'
  priority: 'low' | 'medium' | 'high'
  title: string
  description: string
  action?: string
  suggestedTime?: Date
}

/**
 * Predict churn probability for a convert
 */
export async function predictChurn(convertId: string): Promise<ChurnPrediction> {
  const convert = await prisma.convert.findUnique({
    where: { id: convertId },
    include: {
      interactions: { orderBy: { createdAt: 'desc' }, take: 20 },
      attendances: { 
        include: { service: true },
        orderBy: { checkedInAt: 'desc' }, 
        take: 10 
      },
      healthScoreHistory: { orderBy: { computedAt: 'desc' }, take: 5 },
      classEnrollments: true,
      fellowshipMembers: true
    }
  })

  if (!convert) {
    return {
      probability: 0.5,
      riskLevel: 'medium',
      contributingFactors: []
    }
  }

  const factors: Array<{ factor: string; impact: number; description: string }> = []

  // Factor 1: Health Score (highest weight)
  const healthScore = convert.healthScore
  const healthImpact = healthScore < 40 ? 0.9 : healthScore < 60 ? 0.6 : healthScore < 80 ? 0.3 : 0.1
  factors.push({
    factor: 'Health Score',
    impact: healthImpact,
    description: `Health score of ${healthScore} indicates ${healthScore < 50 ? 'poor' : healthScore < 70 ? 'moderate' : 'good'} engagement`
  })

  // Factor 2: Communication Recency
  const lastInteraction = convert.interactions[0]
  const daysSinceContact = lastInteraction
    ? Math.floor((Date.now() - new Date(lastInteraction.createdAt).getTime()) / (1000 * 60 * 60 * 24))
    : 365
  const contactImpact = daysSinceContact > 30 ? 0.8 : daysSinceContact > 14 ? 0.5 : daysSinceContact > 7 ? 0.2 : 0.1
  factors.push({
    factor: 'Contact Recency',
    impact: contactImpact,
    description: daysSinceContact > 30 
      ? `No contact for ${daysSinceContact} days - urgent outreach needed`
      : `Last contact ${daysSinceContact} days ago`
  })

  // Factor 3: Attendance Pattern
  const recentAttendances = convert.attendances.filter(a => a.service.type === 'sunday').length
  const attendanceImpact = recentAttendances === 0 ? 0.7 : recentAttendances < 2 ? 0.4 : 0.1
  factors.push({
    factor: 'Attendance',
    impact: attendanceImpact,
    description: recentAttendances === 0 
      ? 'No recent Sunday service attendance'
      : `${recentAttendances} recent Sunday attendances`
  })

  // Factor 4: Health Score Trend
  const history = convert.healthScoreHistory
  let trendImpact = 0.2
  if (history.length >= 2) {
    const scoreDiff = history[0].score - history[history.length - 1].score
    trendImpact = scoreDiff > 10 ? 0.6 : scoreDiff > 0 ? 0.3 : 0.1
    factors.push({
      factor: 'Score Trend',
      impact: trendImpact,
      description: scoreDiff > 0 ? 'Health score declining' : 'Health score stable or improving'
    })
  }

  // Factor 5: Stage Progression
  const stageProgress = getStageProgress(convert.stage)
  factors.push({
    factor: 'Stage Progress',
    impact: 0.3 - (stageProgress * 0.1),
    description: `Currently in ${convert.stage.replace('_', ' ')} stage`
  })

  // Factor 6: Class Enrollment
  const hasClassEnrollment = convert.classEnrollments.length > 0
  factors.push({
    factor: 'Foundation Class',
    impact: hasClassEnrollment ? 0.1 : 0.4,
    description: hasClassEnrollment ? 'Enrolled in foundation class' : 'Not enrolled in foundation class'
  })

  // Calculate overall probability
  const weights = {
    health: 0.3,
    contact: 0.25,
    attendance: 0.15,
    trend: 0.15,
    stage: 0.1,
    class: 0.05
  }

  const probability = 
    healthImpact * weights.health +
    contactImpact * weights.contact +
    attendanceImpact * weights.attendance +
    trendImpact * weights.trend +
    (0.3 - stageProgress * 0.1) * weights.stage +
    (hasClassEnrollment ? 0.1 : 0.4) * weights.class

  // Determine risk level
  let riskLevel: 'low' | 'medium' | 'high' | 'critical'
  if (probability > 0.7) riskLevel = 'critical'
  else if (probability > 0.5) riskLevel = 'high'
  else if (probability > 0.3) riskLevel = 'medium'
  else riskLevel = 'low'

  // Estimate time to churn
  const timeToChurn = probability > 0.7 ? 7 : probability > 0.5 ? 14 : probability > 0.3 ? 30 : 60

  return {
    probability: Math.min(1, Math.max(0, probability)),
    riskLevel,
    contributingFactors: factors.sort((a, b) => b.impact - a.impact),
    timeToChurn
  }
}

/**
 * Get stage progress (0-7 based on 8 stages)
 */
function getStageProgress(stage: string): number {
  const stages = ['new', 'in_follow_up', 'in_classes', 'in_department', 'in_fellowship', 'established', 'inactive', 'transferred']
  return stages.indexOf(stage)
}

/**
 * Analyze sentiment of text
 */
export async function analyzeSentiment(text: string): Promise<SentimentResult> {
  // Simple rule-based sentiment analysis
  // In production, this would use a proper NLP model or API
  
  const positiveWords = ['happy', 'glad', 'thank', 'blessed', 'excited', 'wonderful', 'great', 'love', 'amazing', 'grateful', 'peace', 'joy', 'hope', 'faith']
  const negativeWords = ['sad', 'angry', 'frustrated', 'disappointed', 'worried', 'struggling', 'problem', 'issue', 'hurt', 'pain', 'difficult', 'hard', 'lost', 'confused']
  const urgentWords = ['urgent', 'emergency', 'help', 'crisis', 'immediately', 'asap', 'now', 'danger', 'suicide', 'death']

  const words = text.toLowerCase().split(/\s+/)
  
  let positiveCount = 0
  let negativeCount = 0
  let urgentCount = 0

  for (const word of words) {
    if (positiveWords.some(p => word.includes(p))) positiveCount++
    if (negativeWords.some(n => word.includes(n))) negativeCount++
    if (urgentWords.some(u => word.includes(u))) urgentCount++
  }

  const total = positiveCount + negativeCount
  let score = 0
  if (total > 0) {
    score = (positiveCount - negativeCount) / total
  }

  let label: 'negative' | 'neutral' | 'positive'
  if (score > 0.2) label = 'positive'
  else if (score < -0.2) label = 'negative'
  else label = 'neutral'

  const emotions = [
    { emotion: 'joy', score: positiveCount / Math.max(words.length / 10, 1) },
    { emotion: 'sadness', score: negativeCount / Math.max(words.length / 10, 1) },
    { emotion: 'fear', score: urgentCount > 0 ? 0.5 : 0.1 },
    { emotion: 'hope', score: positiveWords.some(w => text.toLowerCase().includes(w)) ? 0.6 : 0.2 }
  ]

  return {
    score: Math.max(-1, Math.min(1, score)),
    label,
    emotions,
    urgency: urgentCount > 0 || negativeCount > 3
  }
}

/**
 * Generate recommendations for a convert
 */
export async function generateRecommendations(convertId: string): Promise<Recommendation[]> {
  const convert = await prisma.convert.findUnique({
    where: { id: convertId },
    include: {
      interactions: { orderBy: { createdAt: 'desc' }, take: 5 },
      tasks: { where: { status: { in: ['pending', 'in_progress'] } }, take: 5 },
      healthScoreHistory: { orderBy: { computedAt: 'desc' }, take: 3 }
    }
  })

  if (!convert) return []

  const recommendations: Recommendation[] = []
  const churnPrediction = await predictChurn(convertId)

  // High churn risk - escalate
  if (churnPrediction.riskLevel === 'critical' || churnPrediction.riskLevel === 'high') {
    recommendations.push({
      type: 'escalate',
      priority: 'high',
      title: 'Immediate Outreach Required',
      description: `${convert.firstName} has ${churnPrediction.riskLevel} churn risk (${Math.round(churnPrediction.probability * 100)}%). Schedule personal contact within 24 hours.`,
      action: 'assign_worker',
      suggestedTime: new Date(Date.now() + 24 * 60 * 60 * 1000)
    })
  }

  // No recent contact - recommend contact
  const lastContact = convert.interactions[0]
  const daysSinceContact = lastContact
    ? Math.floor((Date.now() - new Date(lastContact.createdAt).getTime()) / (1000 * 60 * 60 * 24))
    : 999

  if (daysSinceContact > 7) {
    recommendations.push({
      type: 'contact',
      priority: daysSinceContact > 14 ? 'high' : 'medium',
      title: 'Follow-Up Needed',
      description: `It's been ${daysSinceContact} days since last contact. Reach out to check on ${convert.firstName}.`,
      action: convert.phone ? 'call' : 'email',
      suggestedTime: new Date(Date.now() + 2 * 60 * 60 * 1000)
    })
  }

  // Health score declining - recommend intervention
  if (convert.healthScoreHistory.length >= 2) {
    const scoreDiff = convert.healthScoreHistory[0].score - convert.healthScoreHistory[convert.healthScoreHistory.length - 1].score
    if (scoreDiff > 5) {
      recommendations.push({
        type: 'task',
        priority: 'high',
        title: 'Health Score Intervention',
        description: `${convert.firstName}'s health score has dropped by ${scoreDiff} points. Investigate cause and provide support.`,
        action: 'create_task'
      })
    }
  }

  // New convert - recommend nurturing
  if (convert.stage === 'new') {
    recommendations.push({
      type: 'nurture',
      priority: 'medium',
      title: 'New Convert Journey',
      description: `${convert.firstName} is a new convert. Ensure welcome sequence is active and assign a mentor.`,
      action: 'enroll_sequence'
    })
  }

  // Good progress - recommend celebration
  if (convert.healthScore > 80 && convert.stage !== 'new') {
    recommendations.push({
      type: 'celebrate',
      priority: 'low',
      title: 'Celebrate Progress',
      description: `${convert.firstName} shows excellent engagement. Consider acknowledging their progress and inviting to deeper involvement.`,
      action: 'send_message'
    })
  }

  return recommendations.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })
}

/**
 * Batch predict churn for all converts in a client
 */
export async function batchPredictChurn(clientId: string): Promise<Array<{ convertId: string; prediction: ChurnPrediction }>> {
  const converts = await prisma.convert.findMany({
    where: { clientId },
    select: { id: true }
  })

  const results: Array<{ convertId: string; prediction: ChurnPrediction }> = []

  for (const convert of converts) {
    const prediction = await predictChurn(convert.id)
    results.push({ convertId: convert.id, prediction })

    // Update convert's churn risk
    await prisma.convert.update({
      where: { id: convert.id },
      data: { churnRisk: prediction.probability }
    })
  }

  return results.sort((a, b) => b.prediction.probability - a.prediction.probability)
}

/**
 * Get at-risk converts summary
 */
export async function getAtRiskSummary(clientId: string) {
  const converts = await prisma.convert.findMany({
    where: { clientId, churnRisk: { gt: 0.5 } },
    select: { id: true, firstName: true, lastName: true, churnRisk: true, healthScore: true, stage: true }
  })

  return {
    total: converts.length,
    critical: converts.filter(c => c.churnRisk > 0.7).length,
    high: converts.filter(c => c.churnRisk > 0.5 && c.churnRisk <= 0.7).length,
    converts: converts.slice(0, 20) // Top 20 at-risk
  }
}

/**
 * Generate optimal contact time for a convert
 */
export async function getOptimalContactTime(convertId: string): Promise<{
  bestDay: string
  bestTime: string
  bestChannel: 'sms' | 'call' | 'email' | 'whatsapp'
  confidence: number
}> {
  const interactions = await prisma.interaction.findMany({
    where: { convertId },
    orderBy: { createdAt: 'desc' },
    take: 50
  })

  if (interactions.length < 3) {
    // Not enough data, return defaults
    return {
      bestDay: 'Tuesday',
      bestTime: '14:00',
      bestChannel: 'sms',
      confidence: 0.5
    }
  }

  // Analyze successful contacts (outbound with responses)
  const successfulContacts = interactions.filter(i => 
    i.direction === 'outbound' && 
    i.sentiment && 
    i.sentiment > 0
  )

  // Analyze by day of week
  const dayCounts: Record<string, number> = {}
  const timeCounts: Record<string, number> = {}
  const channelCounts: Record<string, number> = {}

  for (const contact of successfulContacts) {
    const date = new Date(contact.createdAt)
    const day = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][date.getDay()]
    const hour = date.getHours()
    const timeSlot = `${Math.floor(hour / 4) * 4}:00-${Math.floor(hour / 4) * 4 + 4}:00`

    dayCounts[day] = (dayCounts[day] || 0) + 1
    timeCounts[timeSlot] = (timeCounts[timeSlot] || 0) + 1
    channelCounts[contact.channel] = (channelCounts[contact.channel] || 0) + 1
  }

  const bestDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Tuesday'
  const bestTimeSlot = Object.entries(timeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '14:00-18:00'
  const bestChannel = (Object.entries(channelCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'sms') as 'sms' | 'call' | 'email' | 'whatsapp'

  const confidence = Math.min(0.9, 0.5 + (successfulContacts.length * 0.05))

  return {
    bestDay,
    bestTime: bestTimeSlot.split('-')[0],
    bestChannel,
    confidence
  }
}
