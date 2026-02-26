/**
 * /api/milestones/:id
 *
 * PUT  — update a milestone definition
 * DELETE — soft-delete (set isActive = false) a milestone
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

// ─── PUT /api/milestones/:id ──────────────────────────────────────────────────

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: { name?: string; category?: string; sequence?: number; description?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  // Verify ownership / tenant isolation
  const existing = await prisma.milestone.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!existing) {
    return NextResponse.json({ error: 'Milestone not found' }, { status: 404 })
  }

  const { name, category, sequence, description } = body

  try {
    const milestone = await prisma.milestone.update({
      where: { id: params.id },
      data: {
        ...(name        !== undefined ? { name }        : {}),
        ...(category    !== undefined ? { category }    : {}),
        ...(sequence    !== undefined ? { sequence }    : {}),
        ...(description !== undefined ? { description } : {}),
      },
    })

    return NextResponse.json({ milestone })
  } catch (err) {
    console.error('[PUT /api/milestones/:id]', err)
    return NextResponse.json({ error: 'Failed to update milestone' }, { status: 500 })
  }
}

// ─── DELETE /api/milestones/:id ───────────────────────────────────────────────

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  // Verify ownership / tenant isolation
  const existing = await prisma.milestone.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!existing) {
    return NextResponse.json({ error: 'Milestone not found' }, { status: 404 })
  }

  try {
    // Soft-delete: mark inactive rather than destroying history
    await prisma.milestone.update({
      where: { id: params.id },
      data:  { isActive: false },
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/milestones/:id]', err)
    return NextResponse.json({ error: 'Failed to delete milestone' }, { status: 500 })
  }
}
