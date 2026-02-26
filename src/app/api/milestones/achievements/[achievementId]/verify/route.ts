/**
 * PUT /api/milestones/achievements/:achievementId/verify
 *
 * Verify or reject a pending milestone achievement.
 * Body: { status: 'verified' | 'rejected', notes?: string }
 *
 * Permissions: pastor, class_teacher, admin (enforced via role check).
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'
import { verifyMilestone } from '@/services/milestoneService'

/** Roles permitted to verify milestones */
const VERIFIER_ROLES = ['pastor', 'class_teacher', 'admin', 'super_admin']

export async function PUT(
  request: NextRequest,
  { params }: { params: { achievementId: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  // ── Role check ─────────────────────────────────────────────────────────────
  const hasVerifierRole = await prisma.userRole.findFirst({
    where: {
      userId:   user.id,
      clientId: user.clientId,
      role: {
        name: { in: VERIFIER_ROLES },
      },
    },
    include: { role: true },
  })

  if (!hasVerifierRole) {
    return NextResponse.json(
      { error: 'Forbidden: only pastors, class teachers, or admins can verify milestones' },
      { status: 403 }
    )
  }

  // ── Body validation ────────────────────────────────────────────────────────
  let body: { status?: string; notes?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { status, notes } = body

  if (!status || !['verified', 'rejected'].includes(status)) {
    return NextResponse.json(
      { error: "status must be 'verified' or 'rejected'" },
      { status: 400 }
    )
  }

  const achievementId = params.achievementId
  if (!achievementId) {
    return NextResponse.json({ error: 'achievementId param is required' }, { status: 400 })
  }

  // ── Tenant isolation: make sure this achievement belongs to the user's client
  const achievement = await prisma.convertMilestone.findUnique({
    where:   { id: achievementId },
    include: { convert: { select: { clientId: true } } },
  })

  if (!achievement) {
    return NextResponse.json({ error: 'Achievement not found' }, { status: 404 })
  }

  if (achievement.convert.clientId !== user.clientId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // ── Execute verification ────────────────────────────────────────────────────
  try {
    await verifyMilestone({
      achievementId,
      verifiedBy: user.id,
      status:     status as 'verified' | 'rejected',
      notes,
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)

    if (msg === 'Achievement not found') {
      return NextResponse.json({ error: msg }, { status: 404 })
    }

    if (msg.startsWith('Achievement is already')) {
      return NextResponse.json({ error: msg }, { status: 409 })
    }

    console.error('[PUT /api/milestones/achievements/:achievementId/verify]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
