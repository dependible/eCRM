/**
 * POST /api/events/:id/rsvp
 *   Register a convert (or guest) for the event
 *   Body: { convertId?, guestName?, guestPhone?, guestEmail?, source? }
 *
 * PATCH /api/events/:id/rsvp
 *   Update RSVP status (check-in, no-show, cancel)
 *   Body: { rsvpId, status }
 *
 * GET /api/events/:id/rsvp
 *   List all RSVPs with optional ?status= filter
 *
 * POST /api/events/:id/rsvp/bulk
 *   Bulk-register multiple convertIds
 *   Body: { convertIds: string[] }
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'
import { onEventRsvp } from '@/services/webhookDispatcher'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const event = await prisma.massEvent.findFirst({
    where: { id: params.id, clientId: user.clientId },
    select: { id: true, title: true, capacity: true },
  })
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

  const status = request.nextUrl.searchParams.get('status')
  const where: any = { eventId: params.id }
  if (status) where.status = status

  const rsvps = await prisma.eventRsvp.findMany({
    where,
    orderBy: { createdAt: 'asc' },
    include: {
      convert: {
        select: {
          id: true, firstName: true, lastName: true,
          phone: true, healthScore: true, stage: true,
        },
      },
    },
  })

  const counts = rsvps.reduce((acc: Record<string, number>, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1
    return acc
  }, {})

  return NextResponse.json({
    event,
    rsvps,
    total: rsvps.length,
    statusCounts: counts,
    capacityUsed: event.capacity ? `${rsvps.filter(r => r.status !== 'cancelled').length}/${event.capacity}` : null,
  })
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  // Check for bulk mode
  const isBulk = request.nextUrl.searchParams.get('bulk') === '1'

  const event = await prisma.massEvent.findFirst({
    where:   { id: params.id, clientId: user.clientId },
    include: { _count: { select: { rsvps: true } } },
  })
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

  // Capacity check (exclude cancelled)
  if (event.capacity !== null) {
    const active = await prisma.eventRsvp.count({
      where: { eventId: params.id, status: { not: 'cancelled' } },
    })
    if (!isBulk && active >= event.capacity) {
      return NextResponse.json({ error: 'Event is at full capacity' }, { status: 409 })
    }
  }

  let body: any
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  // ── Bulk registration ──────────────────────────────────────────────────────
  if (isBulk) {
    const convertIds: string[] = body.convertIds ?? []
    if (!convertIds.length) return NextResponse.json({ error: 'convertIds required' }, { status: 400 })

    const results = await Promise.allSettled(
      convertIds.map((cid) =>
        prisma.eventRsvp.upsert({
          where:  { eventId_convertId: { eventId: params.id, convertId: cid } },
          update: { status: 'registered' },
          create: {
            eventId:   params.id,
            convertId: cid,
            status:    'registered',
            source:    'bulk_import',
          },
        })
      )
    )

    const created  = results.filter((r) => r.status === 'fulfilled').length
    const failed   = results.filter((r) => r.status === 'rejected').length
    return NextResponse.json({ created, failed, total: convertIds.length }, { status: 201 })
  }

  // ── Single registration ────────────────────────────────────────────────────
  const { convertId, guestName, guestPhone, guestEmail, source } = body

  if (!convertId && !guestName) {
    return NextResponse.json({ error: 'convertId or guestName required' }, { status: 400 })
  }

  // Check convert belongs to tenant
  if (convertId) {
    const c = await prisma.convert.findFirst({
      where: { id: convertId, clientId: user.clientId },
    })
    if (!c) return NextResponse.json({ error: 'Convert not found' }, { status: 404 })
  }

  const rsvp = await prisma.eventRsvp.upsert({
    where:  {
      eventId_convertId: convertId
        ? { eventId: params.id, convertId }
        : { eventId: params.id, convertId: '' }, // will create new
    },
    update: { status: 'registered', guestName, guestPhone, guestEmail },
    create: {
      eventId:    params.id,
      convertId:  convertId ?? null,
      guestName:  guestName ?? null,
      guestPhone: guestPhone ?? null,
      guestEmail: guestEmail ?? null,
      status:     'registered',
      source:     source ?? 'manual',
    },
  })

  // Fire RSVP webhook
  onEventRsvp(user.clientId, {
    eventId:    params.id,
    eventTitle: event.title,
    convertId:  convertId ?? null,
    guestName:  guestName ?? null,
    status:     'registered',
  }).catch(() => {})

  return NextResponse.json({ rsvp }, { status: 201 })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  // Verify event belongs to tenant
  const event = await prisma.massEvent.findFirst({
    where: { id: params.id, clientId: user.clientId },
    select: { id: true },
  })
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

  let body: { rsvpId: string; status: string; notes?: string }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { rsvpId, status, notes } = body
  if (!rsvpId) return NextResponse.json({ error: 'rsvpId required' }, { status: 400 })

  const validStatuses = ['registered', 'attended', 'no_show', 'cancelled']
  if (status && !validStatuses.includes(status)) {
    return NextResponse.json({ error: `status must be one of: ${validStatuses.join(', ')}` }, { status: 400 })
  }

  const updated = await prisma.eventRsvp.update({
    where: { id: rsvpId },
    data:  {
      status,
      ...(status === 'attended' ? { checkedInAt: new Date() } : {}),
      ...(notes !== undefined   ? { notes }                   : {}),
    },
  })

  return NextResponse.json({ rsvp: updated })
}
