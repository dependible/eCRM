/**
 * POST   /api/zapier/trigger   — subscribe a Zapier/Make webhook
 * DELETE /api/zapier/trigger?id= — unsubscribe
 * GET    /api/zapier/trigger   — list current subscriptions for the tenant
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'
import { ZAPIER_EVENTS } from '@/app/api/zapier/route'

// We store webhook subscriptions in KV namespace or a generic JSON field.
// Since we use Prisma/SQLite, we'll use a simple dedicated table.
// If the table doesn't exist yet we fall back to a JSON file approach.
// For now we use the Client.config JSON field as a lightweight store.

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

async function saveSubscriptions(clientId: string, subs: any[]) {
  const client = await prisma.client.findFirst({
    where:  { id: clientId },
    select: { config: true },
  })
  let cfg: any = {}
  try {
    cfg = typeof client?.config === 'string' ? JSON.parse(client.config) : (client?.config ?? {})
  } catch {}
  cfg.zapierSubscriptions = subs
  await prisma.client.update({
    where: { id: clientId },
    data:  { config: JSON.stringify(cfg) },
  })
}

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const subs = await getSubscriptions(user.clientId)
  return NextResponse.json({ subscriptions: subs })
}

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: { event: string; targetUrl: string; label?: string }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { event, targetUrl, label } = body
  if (!event)     return NextResponse.json({ error: 'event is required'     }, { status: 400 })
  if (!targetUrl) return NextResponse.json({ error: 'targetUrl is required' }, { status: 400 })

  const validEvent = ZAPIER_EVENTS.find((e) => e.key === event)
  if (!validEvent) {
    return NextResponse.json({
      error:          `Invalid event. Valid events: ${ZAPIER_EVENTS.map((e) => e.key).join(', ')}`,
    }, { status: 400 })
  }

  // Validate URL format
  try { new URL(targetUrl) }
  catch { return NextResponse.json({ error: 'targetUrl must be a valid URL' }, { status: 400 }) }

  const subs = await getSubscriptions(user.clientId)

  // Prevent duplicate subscription for same event + url
  const exists = subs.find((s) => s.event === event && s.targetUrl === targetUrl)
  if (exists) return NextResponse.json({ subscription: exists })

  const subscription = {
    id:        `zap_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    clientId:  user.clientId,
    event,
    targetUrl,
    label:     label ?? validEvent.label,
    createdBy: user.id,
    createdAt: new Date().toISOString(),
    active:    true,
  }

  subs.push(subscription)
  await saveSubscriptions(user.clientId, subs)

  return NextResponse.json({ subscription }, { status: 201 })
}

export async function DELETE(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const id = request.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const subs    = await getSubscriptions(user.clientId)
  const updated = subs.filter((s) => s.id !== id)

  if (updated.length === subs.length) {
    return NextResponse.json({ error: 'Subscription not found' }, { status: 404 })
  }

  await saveSubscriptions(user.clientId, updated)
  return NextResponse.json({ success: true })
}
