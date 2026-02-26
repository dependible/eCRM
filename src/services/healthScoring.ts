/**
 * Health Scoring Engine
 * Computes convert health scores based on 6 weighted factors
 */

import { db as prisma } from '@/lib/db'
import type { Convert } from '@prisma/client'

// Default factor weights (must sum to 100%)
const DEFAULT_WEIGHTS = {
  attendance: 25,      // % of last 4 Sunday services attended
  communication: 20,   // Response rate to calls, SMS, WhatsApp
  classProgress: 20,   // Foundation class enrollment and attendance
  fellowship: 15,      // House fellowship participation
  milestones: 10,      // Salvation, baptism, membership stages
  followUp: 10         // Days since last meaningful contact
}

// Number of converts to update in parallel per batch
const HEALTH_SCORE_CHUNK_SIZE = 10

export type HealthWeights = typeof DEFAULT_WEIGHTS

/**
 * Fetch per-client health score weights from client.config JSON.
 * Falls back to DEFAULT_WEIGHTS if not configured.
 */
export async function getClientHealthWeights(clientId: string): Promise<HealthWeights> {
  try {
    const client = await prisma.client.findUnique({
      where: { id: clientId },
      select: { config: true }
    })
    if (!client?.config) return DEFAULT_WEIGHTS
    const config = JSON.parse(client.config) as Record<string, unknown>
    const weights = config.healthWeights as Partial<HealthWeights> | undefined
    if (!weights) return DEFAULT_WEIGHTS
    // Merge with defaults so partial overrides are safe
    return { ...DEFAULT_WEIGHTS, ...weights }
  } catch {
    return DEFAULT_WEIGHTS
  }
}

export interface HealthFactors {
  attendance: number
  communication: number
  classProgress: number
  fellowship: number
  milestones: number
  followUp: number
}

export interface HealthScoreResult {
  score: number
  factors: HealthFactors
  trend: 'improving' | 'stable' | 'declining'
  previousScore?: number
}

/**
 * Calculate attendance factor (0-100)
 * Based on % of last 4 Sunday services attended
 */
async function calculateAttendanceFactor(convertId: string): Promise<number> {
  const attendances = await prisma.attendance.findMany({
    where: { convertId },
    include: { service: { where: { type: 'sunday' } } },
    orderBy: { checkedInAt: 'desc' },
    take: 4
  })

  if (attendances.length === 0) return 50 // Default for new converts
  
  const sundays = attendances.filter(a => a.service.type === 'sunday')
  return Math.round((sundays.length / 4) * 100)
}

/**
 * Calculate communication factor (0-100)
 * Based on response rate to interactions
 */
async function calculateCommunicationFactor(convertId: string): Promise<number> {
  const interactions = await prisma.interaction.findMany({
    where: { convertId },
    orderBy: { createdAt: 'desc' },
    take: 10
  })

  if (interactions.length === 0) return 50

  // Count inbound responses (replies)
  const inbound = interactions.filter(i => i.direction === 'inbound').length
  const outbound = interactions.filter(i => i.direction === 'outbound').length

  if (outbound === 0) return 50
  
  return Math.min(100, Math.round((inbound / outbound) * 100))
}

/**
 * Calculate class progress factor (0-100)
 * Based on foundation class enrollment and attendance
 */
async function calculateClassProgressFactor(convertId: string): Promise<number> {
  const enrollment = await prisma.classEnrollment.findFirst({
    where: { convertId },
    include: { foundationClass: true }
  })

  if (!enrollment) return 0 // Not enrolled

  if (enrollment.status === 'completed') return 100
  
  const progress = enrollment.progress || 
    Math.round((enrollment.sessionsAttended / (enrollment.foundationClass.totalSessions || 12)) * 100)
  
  return Math.min(100, progress)
}

/**
 * Calculate fellowship factor (0-100)
 * Based on house fellowship membership and attendance
 */
async function calculateFellowshipFactor(convertId: string): Promise<number> {
  const membership = await prisma.fellowshipMember.findFirst({
    where: { convertId }
  })

  if (!membership) return 0 // Not in a fellowship

  // Check for recent fellowship attendance (simplified)
  const recentAttendances = await prisma.attendance.findMany({
    where: { 
      convertId,
      service: { type: 'fellowship' }
    },
    orderBy: { checkedInAt: 'desc' },
    take: 4
  })

  if (recentAttendances.length === 0) return 30 // Member but not attending
  
  // Base score for membership + attendance bonus
  return Math.min(100, 50 + (recentAttendances.length * 12.5))
}

/**
 * Calculate milestones factor (0-100)
 * Based on achieved spiritual milestones
 */
async function calculateMilestonesFactor(convertId: string): Promise<number> {
  const milestones = await prisma.convertMilestone.findMany({
    where: { convertId, status: { in: ['verified', 'pending'] } }
  })

  // Major milestones: salvation, water_baptism, holy_spirit_baptism, membership
  const majorMilestones = ['salvation', 'water_baptism', 'holy_spirit_baptism', 'foundation_class', 'department']
  
  let score = 0
  for (const m of milestones) {
    const milestone = await prisma.milestone.findUnique({ where: { id: m.milestoneId } })
    if (milestone && majorMilestones.includes(milestone.category || '')) {
      score += 20
    } else {
      score += 10
    }
  }

  return Math.min(100, score)
}

/**
 * Calculate follow-up recency factor (0-100)
 * Based on days since last meaningful contact
 */
async function calculateFollowUpFactor(convertId: string): Promise<number> {
  const lastInteraction = await prisma.interaction.findFirst({
    where: { convertId },
    orderBy: { createdAt: 'desc' }
  })

  if (!lastInteraction) return 0

  const daysSinceContact = Math.floor(
    (Date.now() - new Date(lastInteraction.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  )

  // Score decays over time
  if (daysSinceContact <= 3) return 100
  if (daysSinceContact <= 7) return 80
  if (daysSinceContact <= 14) return 60
  if (daysSinceContact <= 21) return 40
  if (daysSinceContact <= 30) return 20
  return 0
}

// ── Stage-specific factor overrides ──────────────────────────────────────────
// How many days a convert must be in 'new' before attendance/communication
// factors start counting (avoids unfair low scores for brand-new converts).
const NEW_CONVERT_GRACE_DAYS = 7

/**
 * Calculate comprehensive health score for a convert.
 *
 * Improvements over naïve weighted sum:
 *  1. Stage-aware baselines — new converts within their grace period receive
 *     0 (not 50) for attendance and communication so they don't get
 *     artificially inflated or deflated scores before any data exists.
 *  2. LifeEvent modifier — active LifeEvent records can add or subtract
 *     points from the final score (clamped to [0, 100]).
 */
export async function calculateHealthScore(
  convertId: string,
  weights: HealthWeights = DEFAULT_WEIGHTS
): Promise<HealthScoreResult> {
  // Calculate all factors + fetch convert meta + fetch LifeEvents in parallel
  const now = new Date()

  const [
    attendance,
    communication,
    classProgress,
    fellowship,
    milestones,
    followUp,
    lastScore,
    convert,
    activeLifeEvents,
  ] = await Promise.all([
    calculateAttendanceFactor(convertId),
    calculateCommunicationFactor(convertId),
    calculateClassProgressFactor(convertId),
    calculateFellowshipFactor(convertId),
    calculateMilestonesFactor(convertId),
    calculateFollowUpFactor(convertId),
    prisma.healthScoreHistory.findFirst({
      where: { convertId },
      orderBy: { computedAt: 'desc' },
    }),
    prisma.convert.findUnique({
      where: { id: convertId },
      select: { stage: true, createdAt: true },
    }),
    prisma.lifeEvent.findMany({
      where: {
        convertId,
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: now } },
        ],
      },
      select: { scoreModifier: true },
    }),
  ])

  // ── Stage-aware baselines ──────────────────────────────────────────────────
  let effectiveAttendance = attendance
  let effectiveCommunication = communication

  if (convert?.stage === 'new') {
    const ageInDays = Math.floor(
      (now.getTime() - new Date(convert.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    )
    if (ageInDays < NEW_CONVERT_GRACE_DAYS) {
      // Within grace period: zero out factors that have no meaningful data yet
      effectiveAttendance = 0
      effectiveCommunication = 0
    }
  }

  const factors: HealthFactors = {
    attendance:    effectiveAttendance,
    communication: effectiveCommunication,
    classProgress,
    fellowship,
    milestones,
    followUp,
  }

  // ── Weighted score ─────────────────────────────────────────────────────────
  const rawScore = Math.round(
    effectiveAttendance    * weights.attendance    / 100 +
    effectiveCommunication * weights.communication / 100 +
    classProgress          * weights.classProgress / 100 +
    fellowship             * weights.fellowship    / 100 +
    milestones             * weights.milestones    / 100 +
    followUp               * weights.followUp      / 100
  )

  // ── LifeEvent modifier ─────────────────────────────────────────────────────
  const lifeEventDelta = activeLifeEvents.reduce(
    (sum, e) => sum + (e.scoreModifier ?? 0),
    0
  )
  const score = Math.min(100, Math.max(0, rawScore + lifeEventDelta))

  // ── Trend ──────────────────────────────────────────────────────────────────
  let trend: 'improving' | 'stable' | 'declining' = 'stable'
  if (lastScore) {
    const diff = score - lastScore.score
    if (diff > 5) trend = 'improving'
    else if (diff < -5) trend = 'declining'
  }

  return {
    score,
    factors,
    trend,
    previousScore: lastScore?.score,
  }
}

/**
 * Update health score for a single convert
 */
export async function updateConvertHealthScore(
  convertId: string,
  weights: HealthWeights = DEFAULT_WEIGHTS
): Promise<void> {
  const result = await calculateHealthScore(convertId, weights)

  // Update convert's health score
  await prisma.convert.update({
    where: { id: convertId },
    data: { 
      healthScore: result.score,
      updatedAt: new Date()
    }
  })

  // Create health score record
  await prisma.healthScore.create({
    data: {
      convertId,
      score: result.score,
      factors: JSON.stringify(result.factors)
    }
  })

  // Create history record
  await prisma.healthScoreHistory.create({
    data: {
      convertId,
      score: result.score,
      factors: JSON.stringify(result.factors)
    }
  })
}

/**
 * Batch update health scores for all converts.
 * Processes converts in parallel chunks (HEALTH_SCORE_CHUNK_SIZE at a time)
 * to avoid overwhelming the DB while staying faster than sequential execution.
 * Per-client weights are pre-fetched once per client to minimise DB queries.
 */
export async function updateAllHealthScores(clientId?: string): Promise<{ updated: number; errors: string[] }> {
  const where = clientId ? { clientId } : {}
  const converts = await prisma.convert.findMany({
    where,
    select: { id: true, clientId: true }
  })

  // Pre-fetch weights once per client to avoid N+1 weight queries
  const weightCache = new Map<string, HealthWeights>()
  const uniqueClientIds = [...new Set(converts.map(c => c.clientId))]
  await Promise.all(
    uniqueClientIds.map(async cid => {
      weightCache.set(cid, await getClientHealthWeights(cid))
    })
  )

  let updated = 0
  const errors: string[] = []

  // Process in chunks to limit DB concurrency
  for (let i = 0; i < converts.length; i += HEALTH_SCORE_CHUNK_SIZE) {
    const chunk = converts.slice(i, i + HEALTH_SCORE_CHUNK_SIZE)
    const results = await Promise.allSettled(
      chunk.map(convert =>
        updateConvertHealthScore(convert.id, weightCache.get(convert.clientId) ?? DEFAULT_WEIGHTS)
      )
    )
    for (const result of results) {
      if (result.status === 'fulfilled') {
        updated++
      } else {
        errors.push(`Failed to update convert: ${result.reason}`)
      }
    }
  }

  return { updated, errors }
}

/**
 * Get health score distribution for a client
 */
export async function getHealthDistribution(clientId: string) {
  const converts = await prisma.convert.findMany({
    where: { clientId },
    select: { healthScore: true }
  })

  const distribution = {
    critical: 0,  // 0-40
    atRisk: 0,    // 40-60
    attention: 0, // 60-80
    healthy: 0    // 80-100
  }

  for (const c of converts) {
    if (c.healthScore < 40) distribution.critical++
    else if (c.healthScore < 60) distribution.atRisk++
    else if (c.healthScore < 80) distribution.attention++
    else distribution.healthy++
  }

  return distribution
}

/**
 * Get converts with declining health scores
 */
export async function getDecliningConverts(clientId: string, limit = 10) {
  const converts = await prisma.convert.findMany({
    where: { clientId },
    include: {
      healthScoreHistory: {
        orderBy: { computedAt: 'desc' },
        take: 2
      },
      source: true,
      assignedWorker: true
    }
  })

  const declining = converts
    .filter(c => {
      const history = c.healthScoreHistory
      if (history.length < 2) return false
      return history[0].score < history[1].score - 5
    })
    .sort((a, b) => {
      const aDiff = a.healthScoreHistory[1]?.score - a.healthScoreHistory[0]?.score || 0
      const bDiff = b.healthScoreHistory[1]?.score - b.healthScoreHistory[0]?.score || 0
      return aDiff - bDiff
    })
    .slice(0, limit)

  return declining
}

export { DEFAULT_WEIGHTS }
