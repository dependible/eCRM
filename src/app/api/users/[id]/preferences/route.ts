import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/users/[id]/preferences - Get user notification preferences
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
    
    // Verify user belongs to same client
    const targetUser = await db.user.findFirst({
      where: { id, clientId: user.clientId }
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const preferences = await db.notificationPreference.findMany({
      where: { 
        userId: id,
        clientId: user.clientId
      }
    })

    // If no preferences exist, return defaults
    if (preferences.length === 0) {
      const defaultPreferences = [
        { notificationType: 'alert', pushEnabled: true, emailEnabled: true, smsEnabled: false, inAppEnabled: true },
        { notificationType: 'task', pushEnabled: true, emailEnabled: true, smsEnabled: false, inAppEnabled: true },
        { notificationType: 'message', pushEnabled: true, emailEnabled: true, smsEnabled: false, inAppEnabled: true },
        { notificationType: 'reminder', pushEnabled: true, emailEnabled: true, smsEnabled: true, inAppEnabled: true },
        { notificationType: 'achievement', pushEnabled: true, emailEnabled: false, smsEnabled: false, inAppEnabled: true }
      ]
      return NextResponse.json({ preferences: defaultPreferences, isDefault: true })
    }

    return NextResponse.json({ preferences })
  } catch (error) {
    console.error('Error fetching preferences:', error)
    return NextResponse.json({ error: 'Failed to fetch preferences' }, { status: 500 })
  }
}

// PUT /api/users/[id]/preferences - Update user notification preferences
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
    const { notificationType, pushEnabled, emailEnabled, smsEnabled, inAppEnabled, quietHoursStart, quietHoursEnd, quietHoursDays } = body

    // Verify user belongs to same client
    const targetUser = await db.user.findFirst({
      where: { id, clientId: user.clientId }
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!notificationType) {
      return NextResponse.json({ error: 'notificationType is required' }, { status: 400 })
    }

    // Upsert preference
    const preference = await db.notificationPreference.upsert({
      where: {
        userId_notificationType: {
          userId: id,
          notificationType
        }
      },
      create: {
        userId: id,
        clientId: user.clientId,
        notificationType,
        pushEnabled: pushEnabled ?? true,
        emailEnabled: emailEnabled ?? true,
        smsEnabled: smsEnabled ?? false,
        inAppEnabled: inAppEnabled ?? true,
        quietHoursStart,
        quietHoursEnd,
        quietHoursDays: quietHoursDays ? JSON.stringify(quietHoursDays) : null
      },
      update: {
        pushEnabled: pushEnabled ?? true,
        emailEnabled: emailEnabled ?? true,
        smsEnabled: smsEnabled ?? false,
        inAppEnabled: inAppEnabled ?? true,
        quietHoursStart,
        quietHoursEnd,
        quietHoursDays: quietHoursDays ? JSON.stringify(quietHoursDays) : null
      }
    })

    return NextResponse.json({ preference })
  } catch (error) {
    console.error('Error updating preferences:', error)
    return NextResponse.json({ error: 'Failed to update preferences' }, { status: 500 })
  }
}

// POST /api/users/[id]/preferences - Batch update preferences
export async function POST(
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
    const { preferences } = body

    // Verify user belongs to same client
    const targetUser = await db.user.findFirst({
      where: { id, clientId: user.clientId }
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (!Array.isArray(preferences)) {
      return NextResponse.json({ error: 'preferences must be an array' }, { status: 400 })
    }

    const results = []
    for (const pref of preferences) {
      const result = await db.notificationPreference.upsert({
        where: {
          userId_notificationType: {
            userId: id,
            notificationType: pref.notificationType
          }
        },
        create: {
          userId: id,
          clientId: user.clientId,
          notificationType: pref.notificationType,
          pushEnabled: pref.pushEnabled ?? true,
          emailEnabled: pref.emailEnabled ?? true,
          smsEnabled: pref.smsEnabled ?? false,
          inAppEnabled: pref.inAppEnabled ?? true
        },
        update: {
          pushEnabled: pref.pushEnabled ?? true,
          emailEnabled: pref.emailEnabled ?? true,
          smsEnabled: pref.smsEnabled ?? false,
          inAppEnabled: pref.inAppEnabled ?? true
        }
      })
      results.push(result)
    }

    return NextResponse.json({ preferences: results, count: results.length })
  } catch (error) {
    console.error('Error batch updating preferences:', error)
    return NextResponse.json({ error: 'Failed to batch update preferences' }, { status: 500 })
  }
}
