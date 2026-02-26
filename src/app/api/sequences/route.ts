import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/sequences - List all sequences
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult

    const sequences = await db.sequence.findMany({
      where: { clientId: user.clientId },
      include: {
        steps: { orderBy: { order: 'asc' } },
        _count: { select: { enrollments: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ sequences })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch sequences' }, { status: 500 })
  }
}

// POST /api/sequences - Create new sequence
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult
    const body = await request.json()
    const { name, triggerType, triggerConfig, steps } = body

    const sequence = await db.sequence.create({
      data: {
        clientId: user.clientId,
        name,
        triggerType,
        triggerConfig: JSON.stringify(triggerConfig || {}),
        isActive: true
      }
    })

    // Create steps
    if (steps && Array.isArray(steps)) {
      for (let i = 0; i < steps.length; i++) {
        await db.sequenceStep.create({
          data: {
            sequenceId: sequence.id,
            order: i + 1,
            type: steps[i].type,
            config: JSON.stringify(steps[i].config || {}),
            delayHours: steps[i].delayHours || 0
          }
        })
      }
    }

    // Create audit log
    await db.auditLog.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        action: 'create',
        entityType: 'Sequence',
        entityId: sequence.id,
        changes: JSON.stringify({ name: sequence.name }),
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    return NextResponse.json({ sequence })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create sequence' }, { status: 500 })
  }
}
