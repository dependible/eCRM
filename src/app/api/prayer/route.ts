/**
 * GET  /api/prayer   — list approved prayer requests (wall view)
 * POST /api/prayer   — submit a new prayer request
 *
 * Query params (GET):
 *   ?pending=1       — list unapproved requests (staff only)
 *   ?convertId=      — filter by convert
 *   ?category=       — filter by category
 *   ?answered=1      — show only answered requests
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const { searchParams } = request.nextUrl
  const pending   = searchParams.get('pending')   === '1'
  const convertId = searchParams.get('convertId')
  const category  = searchParams.get('category')
  const answered  = searchParams.get('answered')  === '1'
  const limit     = Math.min(parseInt(searchParams.get('limit') ?? '50'), 100)

  const where: any = { clientId: user.clientId }
  if (pending) {
    where.isApproved = false
  } else {
    where.isApproved = true
  }
  if (convertId) where.convertId = convertId
  if (category)  where.category  = category
  if (answered)  where.isAnswered = true

  const requests = await prisma.prayerRequest.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take:    limit,
    include: {
      convert: {
        select: { id: true, firstName: true, lastName: true },
      },
      _count: { select: { prayers: true } },
    },
  })

  const enriched = requests.map((r) => ({
    ...r,
    prayerCount: r._count.prayers,
    // Mask name if anonymous
    displayName: r.isAnonymous
      ? 'Anonymous'
      : (r.convert ? `${r.convert.firstName} ${r.convert.lastName}` : 'Staff'),
    _count: undefined,
  }))

  return NextResponse.json({ requests: enriched, total: enriched.length })
}

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: {
    title: string
    body: string
    convertId?: string
    isAnonymous?: boolean
    category?: string
    visibility?: string
    expiresAt?: string
  }

  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  if (!body.title?.trim()) return NextResponse.json({ error: 'title is required' }, { status: 400 })
  if (!body.body?.trim())  return NextResponse.json({ error: 'body is required'  }, { status: 400 })

  const validCategories = ['general','healing','provision','guidance','relationships','salvation']
  const category = validCategories.includes(body.category ?? '') ? body.category : 'general'

  const req = await prisma.prayerRequest.create({
    data: {
      clientId:    user.clientId,
      convertId:   body.convertId ?? null,
      submittedBy: user.id,
      title:       body.title.trim(),
      body:        body.body.trim(),
      isAnonymous: body.isAnonymous ?? false,
      category:    category!,
      visibility:  body.visibility ?? 'members',
      expiresAt:   body.expiresAt ? new Date(body.expiresAt) : null,
      // Auto-approve staff submissions; convert submissions need moderation
      isApproved:  !body.convertId,
    },
  })

  return NextResponse.json({ request: req }, { status: 201 })
}
