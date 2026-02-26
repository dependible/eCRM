import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/presence - Get presence information for users
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const presences = await db.userPresence.findMany({
      where: { clientId: user.clientId },
      orderBy: { lastSeenAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        }
      },
      take: 50
    })

    return NextResponse.json({ presences })
  } catch (error) {
    console.error('Error fetching presence:', error)
    return NextResponse.json({ error: 'Failed to fetch presence' }, { status: 500 })
  }
}

// POST /api/presence - Update presence for current user
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { page, entityId, isOnline } = body

    // Upsert presence record
    const presence = await db.userPresence.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        clientId: user.clientId,
        page: page || '/',
        entityId,
        isOnline: isOnline !== false,
        lastSeenAt: new Date()
      },
      update: {
        page: page || '/',
        entityId,
        isOnline: isOnline !== false,
        lastSeenAt: new Date()
      }
    })

    return NextResponse.json({ presence })
  } catch (error) {
    console.error('Error updating presence:', error)
    return NextResponse.json({ error: 'Failed to update presence' }, { status: 500 })
  }
}

// DELETE /api/presence - Mark user as offline
export async function DELETE(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    await db.userPresence.updateMany({
      where: { userId: user.id, clientId: user.clientId },
      data: { isOnline: false, lastSeenAt: new Date() }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error marking user offline:', error)
    return NextResponse.json({ error: 'Failed to mark user offline' }, { status: 500 })
  }
}
