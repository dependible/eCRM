/**
 * Dependify CRM — Job Scheduler
 *
 * Runs periodic background jobs for:
 *  - Sequence step execution  (every 5 minutes)
 *  - Alert evaluation         (every 15 minutes)
 *  - Health score batch update (every 6 hours)
 *  - Alert auto-escalation    (every 10 minutes)
 *  - Notification cleanup     (daily)
 *
 * Two usage modes:
 *  1. Embedded: imported in src/instrumentation.ts so Next.js starts it on boot.
 *  2. External: POST /api/cron/run?job=<name>&secret=<CRON_SECRET> for managed cron
 *     services (Render, Railway, Vercel Cron, Upstash, etc.).
 */

import { processPendingExecutions } from '@/services/sequenceEngine'
import { evaluateAllAlerts, escalateStaleAlerts } from '@/services/alertEngine'
import { updateAllHealthScores } from '@/services/healthScoring'
import { deleteOldNotifications } from '@/services/notificationService'
import { sendWeeklyReports } from '@/services/weeklyReportService'
import { db } from '@/lib/db'
import { captureException } from '@/lib/monitoring'

export type JobName =
  | 'sequences'
  | 'alerts'
  | 'health_scores'
  | 'escalations'
  | 'cleanup'
  | 'weekly_report'
  | 'heartbeat'
  | 'all'

// ─── Interval handles so the scheduler can be stopped cleanly ─────────────────
const handles: NodeJS.Timeout[] = []
let started = false

// ─── Job log helper ───────────────────────────────────────────────────────────
function log(job: string, message: string, error = false) {
  const ts = new Date().toISOString()
  const prefix = `[Scheduler][${job}][${ts}]`
  if (error) {
    console.error(`${prefix} ERROR: ${message}`)
  } else {
    console.log(`${prefix} ${message}`)
  }
}

// ─── Individual job runners ───────────────────────────────────────────────────

export async function runSequenceJob(): Promise<{ processed: number; errors: string[] }> {
  const errors: string[] = []
  let processed = 0
  try {
    processed = await processPendingExecutions()
    log('sequences', `Processed ${processed} enrollment steps`)
  } catch (err) {
    const msg = String(err)
    errors.push(msg)
    log('sequences', msg, true)
    await captureException(err, { job: 'sequences' })
  }
  return { processed, errors }
}

export async function runAlertJob(): Promise<{ alertsCreated: number; errors: string[] }> {
  const errors: string[] = []
  let alertsCreated = 0
  try {
    // Get all active clients
    const clients = await db.client.findMany({ select: { id: true } })
    for (const client of clients) {
      const result = await evaluateAllAlerts(client.id)
      alertsCreated += result.alertsCreated
    }
    log('alerts', `Created ${alertsCreated} new alerts across ${clients.length} clients`)
  } catch (err) {
    const msg = String(err)
    errors.push(msg)
    log('alerts', msg, true)
  }
  return { alertsCreated, errors }
}

export async function runEscalationJob(): Promise<{ escalated: number; errors: string[] }> {
  const errors: string[] = []
  let escalated = 0
  try {
    escalated = await escalateStaleAlerts()
    log('escalations', `Escalated ${escalated} stale alerts`)
  } catch (err) {
    const msg = String(err)
    errors.push(msg)
    log('escalations', msg, true)
  }
  return { escalated, errors }
}

export async function runHealthScoreJob(): Promise<{ updated: number; errors: string[] }> {
  let updated = 0
  const errors: string[] = []
  try {
    const result = await updateAllHealthScores()
    updated = result.updated
    errors.push(...result.errors)
    log('health_scores', `Updated ${updated} converts (${errors.length} errors)`)
  } catch (err) {
    const msg = String(err)
    errors.push(msg)
    log('health_scores', msg, true)
  }
  return { updated, errors }
}

export async function runWeeklyReportJob(): Promise<{ sent: number; errors: string[] }> {
  const errors: string[] = []
  let sent = 0
  try {
    const result = await sendWeeklyReports()
    sent   = result.sent
    errors.push(...result.errors)
    log('weekly_report', `Sent ${sent} weekly reports (${errors.length} errors)`)
  } catch (err) {
    const msg = String(err)
    errors.push(msg)
    log('weekly_report', msg, true)
  }
  return { sent, errors }
}

export async function runCleanupJob(): Promise<{ deleted: number; errors: string[] }> {
  const errors: string[] = []
  let deleted = 0
  try {
    deleted = await deleteOldNotifications(90)
    log('cleanup', `Deleted ${deleted} old notifications`)
  } catch (err) {
    const msg = String(err)
    errors.push(msg)
    log('cleanup', msg, true)
    await captureException(err, { job: 'cleanup' })
  }
  return { deleted, errors }
}

export async function runHeartbeatJob(): Promise<{ ok: boolean }> {
  try {
    // Write a heartbeat audit log so the /api/health endpoint can detect scheduler liveness
    await db.auditLog.create({
      data: {
        clientId:   'system',
        action:     'scheduler_heartbeat',
        entityType: 'Scheduler',
        ipAddress:  'localhost',
      },
    })
    log('heartbeat', 'Heartbeat recorded')
    return { ok: true }
  } catch (err) {
    log('heartbeat', String(err), true)
    return { ok: false }
  }
}

// ─── Run a named job on-demand (used by the cron API endpoint) ────────────────
export async function runJob(job: JobName): Promise<Record<string, unknown>> {
  switch (job) {
    case 'sequences':
      return runSequenceJob()
    case 'alerts':
      return runAlertJob()
    case 'escalations':
      return runEscalationJob()
    case 'health_scores':
      return runHealthScoreJob()
    case 'cleanup':
      return runCleanupJob()
    case 'weekly_report':
      return runWeeklyReportJob()
    case 'heartbeat':
      return runHeartbeatJob()
    case 'all': {
      const [sequences, alerts, escalations, cleanup] = await Promise.allSettled([
        runSequenceJob(),
        runAlertJob(),
        runEscalationJob(),
        runCleanupJob(),
      ])
      return { sequences, alerts, escalations, cleanup }
    }
    default:
      throw new Error(`Unknown job: ${job}`)
  }
}

// ─── Start the embedded scheduler (called from instrumentation.ts) ────────────
export function startScheduler() {
  if (started) {
    log('scheduler', 'Already running — skipping duplicate start')
    return
  }
  started = true
  log('scheduler', 'Starting background job scheduler...')

  // Sequence steps: every 5 minutes
  handles.push(
    setInterval(runSequenceJob, 5 * 60 * 1000)
  )

  // Alert evaluation: every 15 minutes
  handles.push(
    setInterval(runAlertJob, 15 * 60 * 1000)
  )

  // Alert auto-escalation: every 10 minutes
  handles.push(
    setInterval(runEscalationJob, 10 * 60 * 1000)
  )

  // Health score batch: every 6 hours
  handles.push(
    setInterval(runHealthScoreJob, 6 * 60 * 60 * 1000)
  )

  // Cleanup: every 24 hours
  handles.push(
    setInterval(runCleanupJob, 24 * 60 * 60 * 1000)
  )

  // Weekly reports: every 7 days (Sunday midnight)
  handles.push(
    setInterval(runWeeklyReportJob, 7 * 24 * 60 * 60 * 1000)
  )

  // Heartbeat: every 5 minutes (used by /api/health to confirm scheduler is alive)
  handles.push(
    setInterval(runHeartbeatJob, 5 * 60 * 1000)
  )

  // Run sequences + escalations immediately on startup (catch up on missed steps)
  setTimeout(() => {
    runSequenceJob().catch(console.error)
    runEscalationJob().catch(console.error)
  }, 10_000) // 10-second grace period for DB to be ready

  log('scheduler', 'Scheduler started — jobs registered')
}

export function stopScheduler() {
  handles.forEach(clearInterval)
  handles.length = 0
  started = false
  log('scheduler', 'Scheduler stopped')
}
