/**
 * POST /api/milestones/:id/achieve
 *
 * Submit a milestone achievement for verification.
 * Body: { convertId: string, notes?: string }
 *
 * Returns: { achievementId: string, verifierUserId: string | null }
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { submitMilestone } from '@/services/milestoneService'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: { convertId?: string; notes?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { convertId, notes } = body

  if (!convertId) {
    return NextResponse.json({ error: 'convertId is required' }, { status: 400 })
  }

  const milestoneId = params.id
  if (!milestoneId) {
    return NextResponse.json({ error: 'milestoneId param is required' }, { status: 400 })
  }

  try {
    const result = await submitMilestone({
      convertId,
      milestoneId,
      submittedBy: user.id,
      notes,
    })

    return NextResponse.json(result, { status: 201 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)

    if (msg === 'Convert or Milestone not found') {
      return NextResponse.json({ error: msg }, { status: 404 })
    }

    console.error('[POST /api/milestones/:id/achieve]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
