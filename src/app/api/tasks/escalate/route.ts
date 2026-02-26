import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { TaskStatus } from '@prisma/client'
import { requireAuth } from '@/lib/auth'


// GET /api/tasks/escalate - Get overdue tasks for escalation
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const hours = parseInt(searchParams.get('hours') || '24')

    const cutoffDate = new Date()
    cutoffDate.setHours(cutoffDate.getHours() - hours)

    const overdueTasks = await db.task.findMany({
      where: {
        clientId: user.clientId,
        status: { in: [TaskStatus.pending, TaskStatus.in_progress] },
        dueDate: { lt: new Date() }
      },
      include: {
        convert: { select: { id: true, firstName: true, lastName: true, healthScore: true } },
        user: { select: { id: true, name: true, email: true } },
        taskType: { select: { id: true, name: true, slaHours: true } }
      },
      orderBy: { dueDate: 'asc' },
      take: 50
    })

    return NextResponse.json({ tasks: overdueTasks })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch overdue tasks' }, { status: 500 })
  }
}

// POST /api/tasks/escalate - Escalate a task
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { taskId, escalateToUserId, reason } = body

    // Get the task
    const task = await db.task.findUnique({
      where: { id: taskId, clientId: user.clientId },
      include: { user: true }
    })

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    // Create handover for escalation
    const handover = await db.taskHandover.create({
      data: {
        taskId,
        fromUserId: task.userId,
        toUserId: escalateToUserId,
        reason: `Escalation: ${reason || 'Task overdue'}`,
        status: 'accepted',
        completedAt: new Date()
      }
    })

    // Update task assignment
    await db.task.update({
      where: { id: taskId },
      data: { userId: escalateToUserId }
    })

    // Create notification
    const recipient = await db.user.findUnique({ where: { id: escalateToUserId } })
    if (recipient) {
      await db.notification.create({
        data: {
          clientId: recipient.clientId,
          userId: escalateToUserId,
          type: 'task',
          title: 'Escalated Task Assigned',
          message: `A task has been escalated to you: ${task.title}`,
          data: JSON.stringify({ taskId, handoverId: handover.id })
        }
      })
    }

    return NextResponse.json({ success: true, handover })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to escalate task' }, { status: 500 })
  }
}
