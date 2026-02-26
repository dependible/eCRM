/**
 * PATCH /api/prayer/:id
 *   Approve, mark answered, or update a prayer request
 *   Body: { isApproved?, isAnswered?, answeredNote?, isFeatured? }
 *
 * DELETE /api/prayer/:id
 *   Remove a prayer request
 *
 * POST /api/prayer/:id/pray
 *   Increment prayer count (log a pledge)
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'
import { evaluateChallenges } from '@/services/challengeEngine'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const pr = await prisma.prayerRequest.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!pr) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  let body: {
    isApproved?:    boolean
    isAnswered?:    boolean
    answeredNote?:  string
    moderationNote?: string
    visibility?:    string
  }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const data: any = {}
  if (body.isApproved    !== undefined) data.isApproved    = body.isApproved
  if (body.isAnswered    !== undefined) {
    data.isAnswered  = body.isAnswered
    if (body.isAnswered) data.answeredAt = new Date()
  }
  if (body.answeredNote  !== undefined) data.answeredNote  = body.answeredNote
  if (body.moderationNote !== undefined) data.moderationNote = body.moderationNote
  if (body.visibility    !== undefined) data.visibility    = body.visibility

  const updated = await prisma.prayerRequest.update({
    where: { id: params.id },
    data,
  })

  return NextResponse.json({ request: updated })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const pr = await prisma.prayerRequest.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!pr) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.prayerRequest.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}

// POST /api/prayer/:id/pray  (handled via searchParam to avoid nested route)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const pr = await prisma.prayerRequest.findFirst({
    where: { id: params.id, clientId: user.clientId, isApproved: true },
  })
  if (!pr) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.$transaction([
    prisma.prayerPledge.create({
      data: {
        prayerRequestId: params.id,
        userId:          user.id,
      },
    }),
    prisma.prayerRequest.update({
      where: { id: params.id },
      data:  { prayerCount: { increment: 1 } },
    }),
  ])

  // Evaluate gamification challenges (non-blocking)
  evaluateChallenges(user.id, 'prayer_count').catch(() => {})

  return NextResponse.json({ success: true })
}
