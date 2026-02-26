import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'


// GET /api/tasks/handovers - Get handovers
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const status = searchParams.get('status')

    const where: any = { 
      OR: [
        { fromUser: { clientId: user.clientId } },
        { toUser: { clientId: user.clientId } }
      ]
    }
    if (userId) {
      where.OR = [{ fromUserId: userId }, { toUserId: userId }]
    }
    if (status) where.status = status

    const handovers = await db.taskHandover.findMany({
      where,
      include: {
        task: {
          include: {
            convert: { select: { id: true, firstName: true, lastName: true } }
          }
        },
        fromUser: { select: { id: true, name: true, email: true } },
        toUser: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    })

    return NextResponse.json({ handovers })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch handovers' }, { status: 500 })
  }
}

// POST /api/tasks/handovers - Create handover request
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { taskId, fromUserId, toUserId, reason, notes } = body

    // Verify task belongs to user's client
    const task = await db.task.findFirst({
      where: { id: taskId, clientId: user.clientId }
    })

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    const handover = await db.taskHandover.create({
      data: {
        taskId,
        fromUserId,
        toUserId,
        reason,
        notes,
        status: 'pending'
      }
    })

    // Create notification for recipient
    const recipient = await db.user.findUnique({ where: { id: toUserId } })
    if (recipient) {
      await db.notification.create({
        data: {
          clientId: recipient.clientId,
          userId: toUserId,
          type: 'task',
          title: 'Task Handover Request',
          message: `You have a pending task handover request.`,
          data: JSON.stringify({ handoverId: handover.id, taskId })
        }
      })
    }

    return NextResponse.json({ handover })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create handover' }, { status: 500 })
  }
}

// PUT /api/tasks/handovers - Accept or decline handover
export async function PUT(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { handoverId, action } = body // action: 'accept' or 'decline'

    const handover = await db.taskHandover.findFirst({
      where: { 
        id: handoverId,
        OR: [
          { fromUser: { clientId: user.clientId } },
          { toUser: { clientId: user.clientId } }
        ]
      },
      include: { task: true }
    })

    if (!handover) {
      return NextResponse.json({ error: 'Handover not found' }, { status: 404 })
    }

    if (action === 'accept') {
      // Update task assignment
      await db.task.update({
        where: { id: handover.taskId },
        data: { userId: handover.toUserId }
      })

      await db.taskHandover.update({
        where: { id: handoverId },
        data: { status: 'accepted', completedAt: new Date() }
      })
    } else {
      await db.taskHandover.update({
        where: { id: handoverId },
        data: { status: 'declined', completedAt: new Date() }
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update handover' }, { status: 500 })
  }
}
