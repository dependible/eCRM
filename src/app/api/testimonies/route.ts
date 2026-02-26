/**
 * GET  /api/testimonies  — list approved testimonies
 * POST /api/testimonies  — submit a new testimony
 *
 * Query params:
 *   ?pending=1    staff: list pending moderation
 *   ?featured=1   featured testimonies only
 *   ?convertId=   narrow to a convert
 *   ?category=    filter by category
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'
import { evaluateChallenges } from '@/services/challengeEngine'

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const { searchParams } = request.nextUrl
  const pending   = searchParams.get('pending')  === '1'
  const featured  = searchParams.get('featured') === '1'
  const convertId = searchParams.get('convertId')
  const category  = searchParams.get('category')
  const limit     = Math.min(parseInt(searchParams.get('limit') ?? '50'), 100)

  const where: any = { clientId: user.clientId }
  where.isApproved = pending ? false : true
  if (featured)  where.isFeatured = true
  if (convertId) where.convertId  = convertId
  if (category)  where.category   = category

  const testimonies = await prisma.testimony.findMany({
    where,
    orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    take:    limit,
    include: {
      convert: {
        select: { id: true, firstName: true, lastName: true, photo: true },
      },
    },
  })

  const enriched = testimonies.map((t) => ({
    ...t,
    displayName: t.isAnonymous
      ? 'Anonymous'
      : (t.convert ? `${t.convert.firstName} ${t.convert.lastName}` : 'Staff'),
  }))

  return NextResponse.json({ testimonies: enriched, total: enriched.length })
}

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: {
    title:       string
    body:        string
    convertId?:  string
    category?:   string
    mediaUrl?:   string
    mediaType?:  string
    isAnonymous?: boolean
  }

  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  if (!body.title?.trim()) return NextResponse.json({ error: 'title is required' }, { status: 400 })
  if (!body.body?.trim())  return NextResponse.json({ error: 'body is required'  }, { status: 400 })

  const validCategories = ['salvation','healing','provision','deliverance','relationship','other']
  const category = validCategories.includes(body.category ?? '') ? body.category : 'salvation'

  if (body.convertId) {
    const c = await prisma.convert.findFirst({
      where: { id: body.convertId, clientId: user.clientId },
    })
    if (!c) return NextResponse.json({ error: 'Convert not found' }, { status: 404 })
  }

  const testimony = await prisma.testimony.create({
    data: {
      clientId:    user.clientId,
      convertId:   body.convertId ?? null,
      submittedBy: user.id,
      title:       body.title.trim(),
      body:        body.body.trim(),
      category:    category!,
      mediaUrl:    body.mediaUrl  ?? null,
      mediaType:   body.mediaType ?? null,
      isAnonymous: body.isAnonymous ?? false,
      isApproved:  !body.convertId,  // Staff submissions auto-approved
    },
  })

  // Evaluate gamification challenges (non-blocking)
  evaluateChallenges(user.id, 'testimony_count').catch(() => {})

  return NextResponse.json({ testimony }, { status: 201 })
}
