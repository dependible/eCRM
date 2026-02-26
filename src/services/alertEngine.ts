/**
 * Alert Engine
 * Evaluates alert rules and generates alerts for converts
 */

import { db as prisma } from '@/lib/db'
import { AlertSeverity, AlertStatus } from '@prisma/client'

export interface AlertCondition {
  type: 'health_score_below' | 'health_score_drop' | 'no_contact_days' | 'missed_services' | 'stage_stagnant'
  threshold: number
  comparison?: 'gt' | 'lt' | 'eq' | 'gte' | 'lte'
}

export interface AlertRuleConfig {
  name: string
  description?: string
  condition: AlertCondition
  severity: AlertSeverity
  action?: {
    type: 'notify_worker' | 'notify_leader' | 'create_task' | 'escalate'
    config?: Record<string, unknown>
  }
}

// Default alert rules
export const DEFAULT_ALERT_RULES: AlertRuleConfig[] = [
  {
    name: 'Critical Health Score',
    description: 'Health score dropped below 40',
    condition: { type: 'health_score_below', threshold: 40 },
    severity: AlertSeverity.critical
  },
  {
    name: 'Low Health Score',
    description: 'Health score dropped below 60',
    condition: { type: 'health_score_below', threshold: 60 },
    severity: AlertSeverity.high
  },
  {
    name: 'No Contact 14 Days',
    description: 'No meaningful contact for 14 days',
    condition: { type: 'no_contact_days', threshold: 14 },
    severity: AlertSeverity.medium
  },
  {
    name: 'No Contact 30 Days',
    description: 'No meaningful contact for 30 days',
    condition: { type: 'no_contact_days', threshold: 30 },
    severity: AlertSeverity.high
  },
  {
    name: 'Missed 3 Services',
    description: 'Missed 3 consecutive services',
    condition: { type: 'missed_services', threshold: 3 },
    severity: AlertSeverity.medium
  },
  {
    name: 'Rapid Health Decline',
    description: 'Health score dropped by 20+ points',
    condition: { type: 'health_score_drop', threshold: 20 },
    severity: AlertSeverity.critical
  }
]

/**
 * Evaluate if a convert matches an alert condition
 */
export async function evaluateCondition(convertId: string, condition: AlertCondition): Promise<boolean> {
  const convert = await prisma.convert.findUnique({
    where: { id: convertId },
    include: {
      interactions: { orderBy: { createdAt: 'desc' }, take: 1 },
      healthScoreHistory: { orderBy: { computedAt: 'desc' }, take: 2 },
      attendances: { 
        include: { service: true },
        orderBy: { checkedInAt: 'desc' },
        take: 10 
      }
    }
  })

  if (!convert) return false

  switch (condition.type) {
    case 'health_score_below':
      return convert.healthScore < condition.threshold

    case 'health_score_drop': {
      const history = convert.healthScoreHistory
      if (history.length < 2) return false
      const drop = history[1].score - history[0].score
      return drop >= condition.threshold
    }

    case 'no_contact_days': {
      const lastInteraction = convert.interactions[0]
      if (!lastInteraction) return true
      const daysSince = Math.floor(
        (Date.now() - new Date(lastInteraction.createdAt).getTime()) / (1000 * 60 * 60 * 24)
      )
      return daysSince >= condition.threshold
    }

    case 'missed_services': {
      // Check if convert missed N consecutive services
      // This requires tracking expected vs actual attendance
      // Simplified: check if no attendance in last N weeks
      const recentAttendances = convert.attendances.filter(a => 
        a.service.type === 'sunday'
      )
      if (recentAttendances.length === 0) return true
      
      const lastAttendance = recentAttendances[0]
      const weeksSince = Math.floor(
        (Date.now() - new Date(lastAttendance.checkedInAt).getTime()) / (1000 * 60 * 60 * 24 * 7)
      )
      return weeksSince >= condition.threshold
    }

    case 'stage_stagnant': {
      // Check if convert has been in the same stage for too long
      const stageHistory = await prisma.convertStageHistory.findMany({
        where: { convertId },
        orderBy: { changedAt: 'desc' },
        take: 1
      })
      
      if (stageHistory.length === 0) {
        // No stage change history, check creation date
        const daysSinceCreation = Math.floor(
          (Date.now() - new Date(convert.createdAt).getTime()) / (1000 * 60 * 60 * 24)
        )
        return daysSinceCreation >= condition.threshold
      }

      const daysSinceChange = Math.floor(
        (Date.now() - new Date(stageHistory[0].changedAt).getTime()) / (1000 * 60 * 60 * 24)
      )
      return daysSinceChange >= condition.threshold
    }

    default:
      return false
  }
}

/**
 * Check for duplicate active alerts
 */
async function hasActiveAlert(convertId: string, type: string): Promise<boolean> {
  const existing = await prisma.alert.findFirst({
    where: {
      convertId,
      type,
      status: { in: [AlertStatus.active, AlertStatus.acknowledged] }
    }
  })
  return !!existing
}

/**
 * Create an alert for a convert
 */
export async function createAlert(
  clientId: string,
  convertId: string,
  type: string,
  title: string,
  message: string,
  severity: AlertSeverity,
  userId?: string
): Promise<void> {
  // Check for duplicate
  if (await hasActiveAlert(convertId, type)) {
    return
  }

  await prisma.alert.create({
    data: {
      clientId,
      convertId,
      userId,
      type,
      severity,
      status: AlertStatus.active,
      title,
      message
    }
  })
}

/**
 * Evaluate all alert rules for a convert
 */
export async function evaluateAlertsForConvert(convertId: string): Promise<void> {
  const convert = await prisma.convert.findUnique({
    where: { id: convertId }
  })

  if (!convert) return

  // Get client's alert rules or use defaults
  let alertRules = await prisma.alertRule.findMany({
    where: { clientId: convert.clientId, isActive: true }
  })

  // If no custom rules, create default rules
  if (alertRules.length === 0) {
    for (const rule of DEFAULT_ALERT_RULES) {
      await prisma.alertRule.create({
        data: {
          clientId: convert.clientId,
          name: rule.name,
          description: rule.description,
          condition: JSON.stringify(rule.condition),
          action: JSON.stringify(rule.action || {}),
          severity: rule.severity,
          isActive: true
        }
      })
    }
    alertRules = await prisma.alertRule.findMany({
      where: { clientId: convert.clientId, isActive: true }
    })
  }

  // Evaluate each rule
  for (const rule of alertRules) {
    let condition: AlertCondition
    try {
      condition = JSON.parse(rule.condition)
    } catch {
      console.error(`[AlertEngine] Malformed condition for rule ${rule.id}: ${rule.condition}`)
      continue
    }
    const matches = await evaluateCondition(convertId, condition)

    if (matches) {
      await createAlert(
        convert.clientId,
        convertId,
        rule.name.toLowerCase().replace(/\s+/g, '_'),
        rule.name,
        rule.description || `Alert triggered: ${rule.name}`,
        rule.severity,
        convert.assignedWorkerId || undefined
      )
    }
  }
}

/**
 * Evaluate alerts for all converts in a client
 */
export async function evaluateAllAlerts(clientId: string): Promise<{ alertsCreated: number }> {
  const converts = await prisma.convert.findMany({
    where: { clientId },
    select: { id: true }
  })

  let alertsCreated = 0

  for (const convert of converts) {
    const beforeCount = await prisma.alert.count({
      where: { convertId: convert.id, status: AlertStatus.active }
    })
    
    await evaluateAlertsForConvert(convert.id)
    
    const afterCount = await prisma.alert.count({
      where: { convertId: convert.id, status: AlertStatus.active }
    })
    
    alertsCreated += afterCount - beforeCount
  }

  return { alertsCreated }
}

/**
 * Acknowledge an alert
 */
export async function acknowledgeAlert(alertId: string): Promise<void> {
  await prisma.alert.update({
    where: { id: alertId },
    data: {
      status: AlertStatus.acknowledged,
      acknowledgedAt: new Date()
    }
  })
}

/**
 * Resolve an alert, optionally recording how it was handled.
 *
 * @param resolutionNote    Free-text description of what was done
 * @param resolutionOutcome Structured outcome tag:
 *   "contacted" | "visited" | "escalated" | "no_action" | "other"
 */
export async function resolveAlert(
  alertId: string,
  resolutionNote?: string,
  resolutionOutcome?: string
): Promise<void> {
  await prisma.alert.update({
    where: { id: alertId },
    data: {
      status:            AlertStatus.resolved,
      resolvedAt:        new Date(),
      resolutionNote:    resolutionNote    ?? undefined,
      resolutionOutcome: resolutionOutcome ?? undefined,
    },
  })
}

/**
 * Escalate an alert
 */
export async function escalateAlert(alertId: string, escalateToUserId: string): Promise<void> {
  const alert = await prisma.alert.findUnique({
    where: { id: alertId },
    include: { convert: true }
  })

  if (!alert) return

  await prisma.alert.update({
    where: { id: alertId },
    data: {
      status: AlertStatus.escalated,
      userId: escalateToUserId
    }
  })

  // Create notification for the escalated user
  await prisma.notification.create({
    data: {
      clientId: alert.clientId,
      userId: escalateToUserId,
      type: 'alert',
      title: 'Escalated Alert',
      message: `An alert for ${alert.convert?.firstName} ${alert.convert?.lastName} has been escalated to you.`,
      data: JSON.stringify({ alertId, convertId: alert.convertId })
    }
  })
}

/**
 * Get alert summary by severity
 */
export async function getAlertSummary(clientId: string) {
  const alerts = await prisma.alert.groupBy({
    by: ['severity'],
    where: { clientId, status: AlertStatus.active },
    _count: { id: true }
  })

  const summary = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0
  }

  for (const a of alerts) {
    summary[a.severity] = a._count.id
  }

  return summary
}

// ─── Alert Priority Scoring ────────────────────────────────────────────────────

const SEVERITY_WEIGHT: Record<string, number> = {
  critical: 4,
  high:     3,
  medium:   2,
  low:      1,
}

const STAGE_WEIGHT: Record<string, number> = {
  new:           1.5,
  in_follow_up:  1.3,
  in_classes:    1.1,
  in_department: 1.0,
  in_fellowship: 0.9,
  established:   0.7,
  inactive:      0.5,
  transferred:   0.3,
}

/**
 * Compute a priority score for an unresolved alert.
 *
 * Formula:
 *   priority = severityWeight × daysUnresolved × (100 / healthScore) × stageWeight
 *
 * Higher score = more urgent to action first.
 * `healthScore` is floored at 1 to avoid division by zero.
 */
export async function getAlertPriorityScore(alertId: string): Promise<number> {
  const alert = await prisma.alert.findUnique({
    where: { id: alertId },
    include: { convert: { select: { healthScore: true, stage: true } } },
  })

  if (!alert || !alert.convert) return 0

  const severityWeight = SEVERITY_WEIGHT[alert.severity] ?? 1
  const stageWeight    = STAGE_WEIGHT[alert.convert.stage] ?? 1.0
  const healthScore    = Math.max(1, alert.convert.healthScore)
  const daysUnresolved = (Date.now() - new Date(alert.createdAt).getTime()) / (1000 * 60 * 60 * 24)

  return Math.round(severityWeight * daysUnresolved * (100 / healthScore) * stageWeight * 10) / 10
}

/**
 * Return active alerts for a client sorted by priority score (highest first).
 * Useful for the "critical queue" view in the dashboard.
 */
export async function getAlertsByPriority(clientId: string, limit = 20): Promise<
  { alertId: string; title: string; severity: string; priorityScore: number }[]
> {
  const alerts = await prisma.alert.findMany({
    where: { clientId, status: AlertStatus.active },
    select: { id: true, title: true, severity: true },
  })

  const scored = await Promise.all(
    alerts.map(async a => ({
      alertId:       a.id,
      title:         a.title,
      severity:      a.severity,
      priorityScore: await getAlertPriorityScore(a.id),
    }))
  )

  return scored.sort((a, b) => b.priorityScore - a.priorityScore).slice(0, limit)
}

// ─── Escalation thresholds (hours unacknowledged before escalating) ───────────
const ESCALATION_THRESHOLDS: Record<string, number> = {
  critical: 2,   // Escalate critical alerts after 2 hours
  high: 8,       // Escalate high alerts after 8 hours
  medium: 24,    // Escalate medium alerts after 24 hours
  low: 72,       // Escalate low alerts after 72 hours
}

/**
 * Escalation role chain: Worker → Mentor → Zone Leader → Pastor
 * Walks user roles to find the next person in the chain to notify.
 */
async function findEscalationTarget(
  clientId: string,
  currentUserId: string | null
): Promise<string | null> {
  // Role hierarchy for escalation
  const ROLE_CHAIN = [
    'follow_up_worker',
    'mentor',
    'zone_leader',
    'pastor',
    'admin',
  ]

  // Find current user's role
  let currentRoleName = 'follow_up_worker'
  if (currentUserId) {
    const userRole = await prisma.userRole.findFirst({
      where: { userId: currentUserId },
      include: { role: true },
    })
    if (userRole) currentRoleName = userRole.role.name
  }

  const currentIndex = ROLE_CHAIN.indexOf(currentRoleName)
  if (currentIndex < 0 || currentIndex >= ROLE_CHAIN.length - 1) return null

  // Find a user with the next role in the chain for this client
  for (let i = currentIndex + 1; i < ROLE_CHAIN.length; i++) {
    const nextRole = await prisma.role.findFirst({
      where: { clientId, name: ROLE_CHAIN[i] },
    })
    if (!nextRole) continue

    const nextUser = await prisma.userRole.findFirst({
      where: { clientId, roleId: nextRole.id },
      include: { user: { select: { id: true, isActive: true } } },
    })
    if (nextUser?.user?.isActive) return nextUser.user.id
  }

  return null
}

/**
 * Auto-escalate alerts that have been unacknowledged beyond their threshold.
 * Called by the scheduler every 10 minutes.
 */
export async function escalateStaleAlerts(): Promise<number> {
  const now = new Date()
  let escalated = 0

  // Find all active (unacknowledged) alerts
  const staleAlerts = await prisma.alert.findMany({
    where: { status: AlertStatus.active },
    include: {
      convert: { select: { firstName: true, lastName: true, clientId: true } },
    },
  })

  for (const alert of staleAlerts) {
    const thresholdHours = ESCALATION_THRESHOLDS[alert.severity] ?? 24
    const createdAt = new Date(alert.createdAt)
    const hoursOld = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60)

    if (hoursOld < thresholdHours) continue

    const nextUserId = await findEscalationTarget(
      alert.clientId,
      alert.userId
    )
    if (!nextUserId) continue

    // Escalate
    await prisma.alert.update({
      where: { id: alert.id },
      data: { status: AlertStatus.escalated, userId: nextUserId },
    })

    // Notify the escalation target
    const convertName = alert.convert
      ? `${alert.convert.firstName} ${alert.convert.lastName}`
      : 'a convert'

    await prisma.notification.create({
      data: {
        clientId: alert.clientId,
        userId: nextUserId,
        type: 'alert',
        title: `Escalated ${alert.severity.toUpperCase()} Alert`,
        message: `An unresolved ${alert.severity} alert for ${convertName} has been escalated to you: "${alert.title}"`,
        data: JSON.stringify({ alertId: alert.id, convertId: alert.convertId }),
      },
    })

    escalated++
  }

  return escalated
}
