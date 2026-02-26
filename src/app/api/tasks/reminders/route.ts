import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'


// GET /api/tasks/reminders - Get pending reminders
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const pending = searchParams.get('pending') === 'true'

    const where: any = { task: { clientId: user.clientId } }
    if (pending) where.sentAt = null
    if (userId) where.task = { ...where.task, userId }

    const reminders = await db.taskReminder.findMany({
      where,
      include: {
        task: {
          include: {
            convert: { select: { id: true, firstName: true, lastName: true } }
          }
        }
      },
      orderBy: { reminderAt: 'asc' },
      take: 50
    })

    return NextResponse.json({ reminders })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch reminders' }, { status: 500 })
  }
}

// POST /api/tasks/reminders - Create reminder
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { taskId, reminderAt, type } = body

    // Verify task belongs to user's client
    const task = await db.task.findFirst({
      where: { id: taskId, clientId: user.clientId }
    })

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    const reminder = await db.taskReminder.create({
      data: {
        taskId,
        reminderAt: new Date(reminderAt),
        type: type || 'notification'
      }
    })

    return NextResponse.json({ reminder })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create reminder' }, { status: 500 })
  }
}

// PUT /api/tasks/reminders - Mark reminder as sent
export async function PUT(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { reminderId } = body

    // Verify reminder belongs to user's client
    const reminder = await db.taskReminder.findFirst({
      where: { id: reminderId, task: { clientId: user.clientId } }
    })

    if (!reminder) {
      return NextResponse.json({ error: 'Reminder not found' }, { status: 404 })
    }

    const updatedReminder = await db.taskReminder.update({
      where: { id: reminderId },
      data: { sentAt: new Date() }
    })

    return NextResponse.json({ reminder: updatedReminder })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update reminder' }, { status: 500 })
  }
}
