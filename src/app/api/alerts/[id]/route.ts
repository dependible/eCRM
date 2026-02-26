import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { AlertStatus } from '@prisma/client'
import { requireAuth } from '@/lib/auth'

export async function GET(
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
    
    const alert = await db.alert.findUnique({
      where: { id, clientId: user.clientId },
      include: {
        convert: {
          include: {
            source: true,
            assignedWorker: { select: { id: true, name: true } }
          }
        },
        user: { select: { id: true, name: true } }
      }
    })

    if (!alert) {
      return NextResponse.json({ error: 'Alert not found' }, { status: 404 })
    }

    return NextResponse.json({ alert })
  } catch (error) {
    console.error('Get alert error:', error)
    return NextResponse.json({ error: 'Failed to fetch alert' }, { status: 500 })
  }
}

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
      updateData.status = body.status as AlertStatus
      if (body.status === 'acknowledged') {
        updateData.acknowledgedAt = new Date()
      } else if (body.status === 'resolved') {
        updateData.resolvedAt = new Date()
      }
    }
    
    const alert = await db.alert.update({
      where: { id, clientId: user.clientId },
      data: updateData,
      include: {
        convert: { select: { id: true, firstName: true, lastName: true } }
      }
    })

    return NextResponse.json({ alert })
  } catch (error) {
    console.error('Update alert error:', error)
    return NextResponse.json({ error: 'Failed to update alert' }, { status: 500 })
  }
}
