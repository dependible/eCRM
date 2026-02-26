/**
 * GET  /api/events          — list events for the tenant
 * POST /api/events          — create a new mass event
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const { searchParams } = request.nextUrl
  const status    = searchParams.get('status')    // upcoming | ongoing | completed | cancelled
  const eventType = searchParams.get('eventType')
  const from      = searchParams.get('from')      // ISO date
  const to        = searchParams.get('to')        // ISO date
  const limit     = Math.min(parseInt(searchParams.get('limit') ?? '50'), 100)
  const page      = Math.max(parseInt(searchParams.get('page')  ?? '1'), 1)

  const where: any = { clientId: user.clientId }
  if (status)    where.status    = status
  if (eventType) where.eventType = eventType
  if (from || to) {
    where.startAt = {}
    if (from) where.startAt.gte = new Date(from)
    if (to)   where.startAt.lte = new Date(to)
  }

  const [total, events] = await Promise.all([
    prisma.massEvent.count({ where }),
    prisma.massEvent.findMany({
      where,
      orderBy: { startAt: 'asc' },
      skip:    (page - 1) * limit,
      take:    limit,
      include: {
        _count: { select: { rsvps: true } },
      },
    }),
  ])

  // Attach RSVP counts
  const enriched = events.map((e) => ({
    ...e,
    rsvpCount: e._count.rsvps,
    _count:    undefined,
  }))

  return NextResponse.json({ events: enriched, total, page, limit })
}

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: {
    title: string
    description?: string
    eventType?: string
    venue?: string
    address?: string
    latitude?: number
    longitude?: number
    startAt: string
    endAt?: string
    capacity?: number
    isPublic?: boolean
    coverImage?: string
    tags?: string[]
    notes?: string
  }

  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  if (!body.title?.trim()) return NextResponse.json({ error: 'title is required' }, { status: 400 })
  if (!body.startAt)       return NextResponse.json({ error: 'startAt is required' }, { status: 400 })

  const event = await prisma.massEvent.create({
    data: {
      clientId:    user.clientId,
      title:       body.title.trim(),
      description: body.description,
      eventType:   body.eventType   ?? 'outreach',
      venue:       body.venue,
      address:     body.address,
      latitude:    body.latitude,
      longitude:   body.longitude,
      startAt:     new Date(body.startAt),
      endAt:       body.endAt ? new Date(body.endAt) : null,
      capacity:    body.capacity,
      isPublic:    body.isPublic ?? true,
      coverImage:  body.coverImage,
      tags:        body.tags ? JSON.stringify(body.tags) : null,
      notes:       body.notes,
      createdBy:   user.id,
    },
  })

  return NextResponse.json({ event }, { status: 201 })
}
