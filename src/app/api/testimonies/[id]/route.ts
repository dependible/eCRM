/**
 * GET    /api/testimonies/:id   — get single testimony (increments views)
 * PATCH  /api/testimonies/:id   — approve, feature, moderate
 * DELETE /api/testimonies/:id   — delete testimony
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

  const testimony = await prisma.testimony.findFirst({
    where:   { id: params.id, clientId: user.clientId },
    include: {
      convert: { select: { id: true, firstName: true, lastName: true } },
    },
  })
  if (!testimony) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Increment view count (fire-and-forget)
  prisma.testimony.update({
    where: { id: params.id },
    data:  { views: { increment: 1 } },
  }).catch(() => {})

  return NextResponse.json({ testimony })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const testimony = await prisma.testimony.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!testimony) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  let body: {
    isApproved?:    boolean
    isFeatured?:    boolean
    moderationNote?: string
    title?:         string
    body?:          string
  }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const data: any = {}
  if (body.isApproved    !== undefined) {
    data.isApproved  = body.isApproved
    if (body.isApproved) {
      data.approvedBy = user.id
      data.approvedAt = new Date()
    }
  }
  if (body.isFeatured    !== undefined) data.isFeatured    = body.isFeatured
  if (body.moderationNote !== undefined) data.moderationNote = body.moderationNote
  if (body.title         !== undefined) data.title         = body.title.trim()
  if (body.body          !== undefined) data.body          = body.body.trim()

  const updated = await prisma.testimony.update({ where: { id: params.id }, data })
  return NextResponse.json({ testimony: updated })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const testimony = await prisma.testimony.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!testimony) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.testimony.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}
