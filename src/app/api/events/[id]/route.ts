/**
 * GET    /api/events/:id  — get single event with RSVP stats
 * PATCH  /api/events/:id  — update event
 * DELETE /api/events/:id  — cancel / delete event
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const event = await prisma.massEvent.findFirst({
    where:   { id: params.id, clientId: user.clientId },
    include: {
      _count: { select: { rsvps: true } },
      rsvps:  {
        select: {
          id: true, status: true, guestName: true,
          convert: { select: { id: true, firstName: true, lastName: true, healthScore: true } },
          checkedInAt: true, createdAt: true,
        },
        orderBy: { createdAt: 'asc' },
        take:    200,
      },
    },
  })

  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

  const statusBreakdown = event.rsvps.reduce((acc: Record<string, number>, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1
    return acc
  }, {})

  return NextResponse.json({
    ...event,
    rsvpCount: event._count.rsvps,
    statusBreakdown,
    _count: undefined,
  })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const event = await prisma.massEvent.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

  let body: any
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const allowed = [
    'title','description','eventType','venue','address',
    'latitude','longitude','startAt','endAt','capacity',
    'isPublic','status','coverImage','notes',
  ]
  const data: any = {}
  for (const k of allowed) {
    if (body[k] !== undefined) {
      data[k] = (k === 'startAt' || k === 'endAt') ? new Date(body[k]) : body[k]
    }
  }
  if (body.tags !== undefined) data.tags = JSON.stringify(body.tags)

  const updated = await prisma.massEvent.update({ where: { id: params.id }, data })
  return NextResponse.json({ event: updated })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const event = await prisma.massEvent.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

  // Soft-delete by marking cancelled
  const updated = await prisma.massEvent.update({
    where: { id: params.id },
    data:  { status: 'cancelled' },
  })
  return NextResponse.json({ success: true, event: updated })
}
