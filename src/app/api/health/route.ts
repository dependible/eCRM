/**
 * Health Check Endpoint
 * GET /api/health
 *
 * Returns the operational status of all subsystems.
 * Used by load balancers, uptime monitors, and the ops team.
 *
 * Response shape:
 *   { status: "ok" | "degraded" | "error", checks: { ... }, version, uptime }
 *
 * HTTP status:
 *   200 — healthy or degraded (app is running)
 *   503 — error (critical subsystem down)
 */

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

const START_TIME = Date.now()

interface CheckResult {
  status: 'ok' | 'degraded' | 'error'
  latencyMs?: number
  message?: string
}

// ── Individual checks ─────────────────────────────────────────────────────────

async function checkDatabase(): Promise<CheckResult> {
  const start = Date.now()
  try {
    await db.$queryRaw`SELECT 1`
    return { status: 'ok', latencyMs: Date.now() - start }
  } catch (err) {
    return { status: 'error', latencyMs: Date.now() - start, message: String(err) }
  }
}

async function checkAiService(): Promise<CheckResult> {
  const url = process.env.AI_SERVICE_URL
  if (!url) {
    return { status: 'degraded', message: 'AI_SERVICE_URL not configured' }
  }

  const start = Date.now()
  try {
    const res = await fetch(`${url}/health`, {
      signal: AbortSignal.timeout(3_000),
    })
    if (res.ok) {
      return { status: 'ok', latencyMs: Date.now() - start }
    }
    return {
      status:    'degraded',
      latencyMs: Date.now() - start,
      message:   `AI service returned HTTP ${res.status}`,
    }
  } catch {
    return {
      status:    'degraded',
      latencyMs: Date.now() - start,
      message:   'AI service unreachable',
    }
  }
}

async function checkScheduler(): Promise<CheckResult> {
  // Verify the scheduler marker — scheduler writes a key to process env on start
  // We check if the last run timestamp in DB is recent
  try {
    const recentLog = await db.auditLog.findFirst({
      where: {
        action:     'scheduler_heartbeat',
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!recentLog) {
      // No heartbeat yet — scheduler may not have run.  Not an error on a fresh deploy.
      return { status: 'ok', message: 'No heartbeat logged yet (normal on fresh deploy)' }
    }

    const ageSec = (Date.now() - recentLog.createdAt.getTime()) / 1000
    if (ageSec > 600) { // 10 minutes without a heartbeat is degraded
      return {
        status:  'degraded',
        message: `Last scheduler heartbeat was ${Math.round(ageSec)}s ago`,
      }
    }

    return { status: 'ok', message: `Last heartbeat ${Math.round(ageSec)}s ago` }
  } catch {
    return { status: 'degraded', message: 'Could not read scheduler heartbeat' }
  }
}

// ── GET ───────────────────────────────────────────────────────────────────────
export async function GET(_request: NextRequest) {
  const [dbCheck, aiCheck, schedulerCheck] = await Promise.all([
    checkDatabase(),
    checkAiService(),
    checkScheduler(),
  ])

  const checks = {
    database:  dbCheck,
    ai_service: aiCheck,
    scheduler: schedulerCheck,
  }

  // Determine overall status
  const statuses = Object.values(checks).map(c => c.status)
  let overallStatus: 'ok' | 'degraded' | 'error' = 'ok'
  if (statuses.includes('error'))    overallStatus = 'error'
  else if (statuses.includes('degraded')) overallStatus = 'degraded'

  const body = {
    status:  overallStatus,
    version: process.env.npm_package_version ?? '0.2.0',
    uptimeSec: Math.round((Date.now() - START_TIME) / 1000),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV ?? 'development',
    checks,
  }

  return NextResponse.json(body, {
    status: overallStatus === 'error' ? 503 : 200,
    headers: {
      'Cache-Control': 'no-store',
    },
  })
}
