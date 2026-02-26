/**
 * Zapier / Make (Integromat) REST Connector
 *
 * GET  /api/zapier          — list available triggers & actions (connector meta)
 * POST /api/zapier/trigger  — register a webhook subscription for a trigger event
 * DELETE /api/zapier/trigger?id= — unsubscribe a webhook
 *
 * Trigger events:
 *   convert.created        — a new convert is added
 *   convert.stage_changed  — a convert's stage changes
 *   convert.health_critical — health score drops below 30
 *   alert.created           — a new alert fires
 *   task.completed          — a task is marked done
 *   event.rsvp              — someone RSVPs for a mass event
 *
 * Authentication:
 *   Bearer token (the user's JWT access token) in Authorization header.
 *   Zapier API Key auth can use the same JWT.
 *
 * Usage:
 *   1. Zapier calls POST /api/zapier/trigger with { event, targetUrl }
 *   2. We store the subscription in the DB (ZapierSubscription model or KV)
 *   3. When the event fires, sendZapierWebhook() POSTs the payload to targetUrl
 *   4. To unsubscribe, Zapier calls DELETE /api/zapier/trigger?id=<subscriptionId>
 *
 * The sendZapierWebhook() helper is imported by other API routes to fire events.
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

// ── Supported trigger events ──────────────────────────────────────────────────
export const ZAPIER_EVENTS = [
  {
    key:         'convert.created',
    label:       'New Convert',
    description: 'Fires when a new convert is added to the CRM',
    sampleData:  { id: 'cuid', firstName: 'John', lastName: 'Doe', stage: 'new', healthScore: 50, createdAt: new Date().toISOString() },
  },
  {
    key:         'convert.stage_changed',
    label:       'Convert Stage Changed',
    description: 'Fires when a convert moves to a new stage',
    sampleData:  { convertId: 'cuid', firstName: 'Jane', lastName: 'Smith', fromStage: 'new', toStage: 'in_follow_up', changedAt: new Date().toISOString() },
  },
  {
    key:         'convert.health_critical',
    label:       'Convert Health Critical',
    description: 'Fires when a convert health score drops below 30',
    sampleData:  { convertId: 'cuid', firstName: 'Jane', healthScore: 22, stage: 'in_follow_up' },
  },
  {
    key:         'alert.created',
    label:       'New Alert',
    description: 'Fires when a new alert is triggered',
    sampleData:  { id: 'cuid', type: 'health_drop', severity: 'high', convertId: 'cuid', createdAt: new Date().toISOString() },
  },
  {
    key:         'task.completed',
    label:       'Task Completed',
    description: 'Fires when a follow-up task is marked complete',
    sampleData:  { id: 'cuid', title: 'Call John', convertId: 'cuid', completedAt: new Date().toISOString() },
  },
  {
    key:         'event.rsvp',
    label:       'Event RSVP',
    description: 'Fires when someone RSVPs for a mass event',
    sampleData:  { eventId: 'cuid', eventTitle: 'Easter Crusade', convertId: 'cuid', status: 'registered' },
  },
] as const

export type ZapierEventKey = typeof ZAPIER_EVENTS[number]['key']

// ── Connector meta ────────────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error

  const { searchParams } = request.nextUrl
  const view = searchParams.get('view')

  // Return sample data for a trigger (Zapier "perform list" step)
  if (view === 'sample') {
    const event = ZAPIER_EVENTS.find((e) => e.key === searchParams.get('event'))
    return NextResponse.json(event ? [event.sampleData] : [])
  }

  return NextResponse.json({
    name:     'Church CRM',
    version:  '1.0',
    triggers: ZAPIER_EVENTS.map(({ key, label, description }) => ({ key, label, description })),
  })
}
