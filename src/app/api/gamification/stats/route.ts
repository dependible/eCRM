import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    // Return demo stats for now
    // TODO: Implement real stats from database
    const stats = {
      totalPoints: 150,
      level: 2,
      pointsToNextLevel: 50,
      badges: [],
      streak: { current: 3, best: 7 }
    }
    
    return NextResponse.json({ stats })
  } catch (error) {
    console.error('Gamification stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
