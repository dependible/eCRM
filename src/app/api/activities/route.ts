import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/activities - List all activities (activity stream)
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const convertId = searchParams.get('convertId')
    const entityType = searchParams.get('entityType')
    const action = searchParams.get('action')

    const where: Record<string, unknown> = { clientId: user.clientId }
    if (userId) where.userId = userId
    if (convertId) where.convertId = convertId
    if (entityType) where.entityType = entityType
    if (action) where.action = action
    where.isPublic = true // Only show public activities by default

    const activities = await db.activityStream.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100
    })

    return NextResponse.json({ activities })
  } catch (error) {
    console.error('Error fetching activities:', error)
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 })
  }
}

// POST /api/activities - Log a new activity
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { convertId, entityType, entityId, action, description, metadata, isPublic } = body

    const activity = await db.activityStream.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        convertId,
        entityType,
        entityId,
        action,
        description,
        metadata: metadata ? JSON.stringify(metadata) : null,
        isPublic: isPublic !== false
      }
    })

    return NextResponse.json({ activity })
  } catch (error) {
    console.error('Error creating activity:', error)
    return NextResponse.json({ error: 'Failed to create activity' }, { status: 500 })
  }
}
