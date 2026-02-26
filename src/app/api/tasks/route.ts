import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { TaskStatus, TaskPriority } from '@prisma/client'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')
    
    const where: any = { clientId: user.clientId, userId: userId || user.id }
    
    if (status && status !== 'all') {
      where.status = status as TaskStatus
    }

    const tasks = await db.task.findMany({
      where,
      include: {
        convert: { select: { id: true, firstName: true, lastName: true, healthScore: true } },
        taskType: true
      },
      orderBy: { dueDate: 'asc' },
      take: 100
    })

    return NextResponse.json({ tasks })
  } catch (error) {
    console.error('Get tasks error:', error)
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult
    const body = await request.json()

    const task = await db.task.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        convertId: body.convertId || null,
        taskTypeId: body.taskTypeId || null,
        title: body.title,
        description: body.description || null,
        status: TaskStatus.pending,
        priority: body.priority as TaskPriority || TaskPriority.medium,
        dueDate: body.dueDate ? new Date(body.dueDate) : null
      },
      include: {
        convert: { select: { id: true, firstName: true, lastName: true } },
        taskType: true
      }
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        action: 'create',
        entityType: 'Task',
        entityId: task.id,
        changes: JSON.stringify({ title: task.title }),
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    return NextResponse.json({ task })
  } catch (error) {
    console.error('Create task error:', error)
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}
