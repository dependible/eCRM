/**
 * External Cron Trigger Endpoint
 * POST /api/cron/run?job=<name>&secret=<CRON_SECRET>
 *
 * Use this with any external cron service:
 *  - Vercel Cron Jobs
 *  - Render Cron Jobs
 *  - Upstash QStash
 *  - Railway Cron
 *  - A simple Linux cron: curl -X POST https://your-app.com/api/cron/run?job=all&secret=xxx
 *
 * Set CRON_SECRET in your environment variables.
 * Recommended schedules:
 *   sequences    → every 5 minutes
 *   alerts       → every 15 minutes
 *   escalations  → every 10 minutes
 *   health_scores → every 6 hours
 *   cleanup      → daily
 *   all          → every 5 minutes (runs sequences + alerts + escalations + cleanup)
 */

import { NextRequest, NextResponse } from 'next/server'
import { runJob, type JobName } from '@/lib/scheduler'

const CRON_SECRET = process.env.CRON_SECRET

export async function POST(request: NextRequest) {
  // ── Secret validation ────────────────────────────────────────────────────
  if (CRON_SECRET) {
    const provided =
      request.nextUrl.searchParams.get('secret') ||
      request.headers.get('x-cron-secret')

    if (provided !== CRON_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  const job = (request.nextUrl.searchParams.get('job') || 'all') as JobName

  const validJobs: JobName[] = [
    'sequences',
    'alerts',
    'escalations',
    'health_scores',
    'cleanup',
    'weekly_report',
    'all',
  ]

  if (!validJobs.includes(job)) {
    return NextResponse.json(
      { error: `Invalid job name. Valid options: ${validJobs.join(', ')}` },
      { status: 400 }
    )
  }

  const startedAt = Date.now()

  try {
    const result = await runJob(job)
    return NextResponse.json({
      success: true,
      job,
      result,
      durationMs: Date.now() - startedAt,
      runAt: new Date().toISOString(),
    })
  } catch (err) {
    console.error('[cron/run] Job failed:', err)
    return NextResponse.json(
      {
        success: false,
        job,
        error: String(err),
        durationMs: Date.now() - startedAt,
      },
      { status: 500 }
    )
  }
}

// Also handle GET for simple testing from the browser
export async function GET(request: NextRequest) {
  return POST(request)
}
