/**
 * GET /api/milestones/achievements
 *
 * List milestone achievements for the current client.
 *
 * Query params:
 *   convertId?   — filter by convert
 *   status?      — 'pending' | 'verified' | 'rejected'  (default: all)
 *   limit?       — max records to return (default: 50)
 *   offset?      — pagination offset (default: 0)
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const { searchParams } = new URL(request.url)

  const convertId = searchParams.get('convertId') ?? undefined
  const status    = searchParams.get('status')    ?? undefined
  const limit     = Math.min(parseInt(searchParams.get('limit')  ?? '50',  10), 200)
  const offset    = Math.max(parseInt(searchParams.get('offset') ?? '0',   10), 0)

  // Validate status
  const validStatuses = ['pending', 'verified', 'rejected']
  if (status && !validStatuses.includes(status)) {
    return NextResponse.json(
      { error: `status must be one of: ${validStatuses.join(', ')}` },
      { status: 400 }
    )
  }

  try {
    const where = {
      // Scope to client via the convert relation
      convert: { clientId: user.clientId },
      ...(convertId ? { convertId }                          : {}),
      ...(status    ? { status: status as 'pending' | 'verified' | 'rejected' } : {}),
    }

    const [achievements, total] = await Promise.all([
      prisma.convertMilestone.findMany({
        where,
        orderBy: { achievedAt: 'desc' },
        skip:    offset,
        take:    limit,
        include: {
          convert: {
            select: {
              id:        true,
              firstName: true,
              lastName:  true,
              stage:     true,
              assignedWorker: {
                select: { id: true, name: true },
              },
            },
          },
          milestone: {
            select: {
              id:          true,
              name:        true,
              description: true,
              category:    true,
            },
          },
        },
      }),
      prisma.convertMilestone.count({ where }),
    ])

    return NextResponse.json({
      achievements,
      total,
      limit,
      offset,
    })
  } catch (err) {
    console.error('[GET /api/milestones/achievements]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
