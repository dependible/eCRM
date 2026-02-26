/**
 * webhookDispatcher.ts
 *
 * Central outbound webhook dispatcher.
 * Called by API routes when events occur to fan-out to all registered
 * Zapier/Make subscriptions and to Slack notifications.
 *
 * Usage:
 *   import { dispatchWebhook } from '@/services/webhookDispatcher'
 *
 *   await dispatchWebhook(clientId, 'convert.created', {
 *     id: convert.id, firstName: convert.firstName, ...
 *   })
 */

import { db as prisma } from '@/lib/db'
import { createHmac } from 'crypto'

const WEBHOOK_SECRET = process.env.WEBHOOK_SIGNING_SECRET ?? process.env.JWT_SECRET ?? 'webhook-secret'

// ── Subscription store helper (mirrors zapier/trigger/route.ts) ───────────────
async function getSubscriptions(clientId: string): Promise<any[]> {
  const client = await prisma.client.findFirst({
    where:  { id: clientId },
    select: { config: true },
  })
  try {
    const cfg = typeof client?.config === 'string' ? JSON.parse(client.config) : (client?.config ?? {})
    return cfg.zapierSubscriptions ?? []
  } catch {
    return []
  }
}

// ── HMAC signing for outbound payloads ────────────────────────────────────────
function signPayload(body: string): string {
  return createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex')
}

// ── Single webhook delivery ───────────────────────────────────────────────────
async function deliver(targetUrl: string, event: string, payload: object): Promise<boolean> {
  const body      = JSON.stringify({ event, payload, deliveredAt: new Date().toISOString() })
  const signature = signPayload(body)

  try {
    const res = await fetch(targetUrl, {
      method:  'POST',
      headers: {
        'Content-Type':           'application/json',
        'X-CRM-Event':            event,
        'X-CRM-Signature':        `sha256=${signature}`,
        'X-CRM-Delivery':         `d_${Date.now()}`,
      },
      body,
      signal: AbortSignal.timeout(10_000),  // 10s timeout
    })
    return res.ok
  } catch {
    return false
  }
}

// ── Main dispatcher ───────────────────────────────────────────────────────────
export async function dispatchWebhook(
  clientId: string,
  event:    string,
  payload:  object
): Promise<{ sent: number; failed: number }> {
  const subs = await getSubscriptions(clientId)
  const relevant = subs.filter((s) => s.active && s.event === event)

  if (relevant.length === 0) return { sent: 0, failed: 0 }

  const results = await Promise.allSettled(
    relevant.map((s) => deliver(s.targetUrl, event, payload))
  )

  const sent   = results.filter((r) => r.status === 'fulfilled' && r.value).length
  const failed = results.length - sent

  if (failed > 0) {
    console.warn(`[webhookDispatcher] ${failed}/${results.length} delivery failures for event "${event}"`)
  }

  return { sent, failed }
}

// ── Convenience typed dispatchers ─────────────────────────────────────────────

export async function onConvertCreated(clientId: string, convert: {
  id: string; firstName: string; lastName: string
  stage: string; healthScore: number; createdAt: Date
}) {
  return dispatchWebhook(clientId, 'convert.created', {
    ...convert,
    createdAt: convert.createdAt.toISOString(),
  })
}

export async function onConvertStageChanged(clientId: string, data: {
  convertId:  string
  firstName:  string
  lastName:   string
  fromStage:  string
  toStage:    string
  changedAt?: Date
}) {
  return dispatchWebhook(clientId, 'convert.stage_changed', {
    ...data,
    changedAt: (data.changedAt ?? new Date()).toISOString(),
  })
}

export async function onConvertHealthCritical(clientId: string, data: {
  convertId:   string
  firstName:   string
  healthScore: number
  stage:       string
}) {
  return dispatchWebhook(clientId, 'convert.health_critical', data)
}

export async function onAlertCreated(clientId: string, alert: {
  id: string; type: string; severity: string; convertId: string; createdAt: Date
}) {
  return dispatchWebhook(clientId, 'alert.created', {
    ...alert,
    createdAt: alert.createdAt.toISOString(),
  })
}

export async function onTaskCompleted(clientId: string, task: {
  id: string; title: string; convertId: string; completedAt: Date
}) {
  return dispatchWebhook(clientId, 'task.completed', {
    ...task,
    completedAt: task.completedAt.toISOString(),
  })
}

export async function onEventRsvp(clientId: string, data: {
  eventId:    string
  eventTitle: string
  convertId:  string | null
  guestName:  string | null
  status:     string
}) {
  return dispatchWebhook(clientId, 'event.rsvp', data)
}
