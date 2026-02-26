import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { TaskStatus } from '@prisma/client'
import { requireAuth } from '@/lib/auth'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params
    const body = await request.json()
    
    const updateData: any = {}
    
    if (body.status) {
      updateData.status = body.status as TaskStatus
      if (body.status === 'completed') {
        updateData.completedAt = new Date()
      }
    }
    if (body.notes !== undefined) updateData.notes = body.notes
    
    const task = await db.task.update({
      where: { id, clientId: user.clientId },
      data: updateData,
      include: {
        convert: { select: { id: true, firstName: true, lastName: true } }
      }
    })

    return NextResponse.json({ task })
  } catch (error) {
    console.error('Update task error:', error)
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params
    
    await db.task.delete({ where: { id, clientId: user.clientId } })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete task error:', error)
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 })
  }
}
