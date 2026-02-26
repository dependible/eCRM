import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'

const POINT_RULES = {
  convert_created: 10,
  task_completed: 5,
  interaction_logged: 3,
  alert_resolved: 15,
  milestone_achieved: 20,
  perfect_attendance: 25,
  referral_made: 50,
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const body = await request.json()
    const { action, referenceId } = body

    // TODO: Implement real points awarding in database
    const pointsAwarded = POINT_RULES[action as keyof typeof POINT_RULES] || 0

    return NextResponse.json({
      pointsAwarded,
      totalPoints: 150 + pointsAwarded,
      newBadges: []
    })
  } catch (error) {
    console.error('Award points error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    return NextResponse.json({ rules: POINT_RULES })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
