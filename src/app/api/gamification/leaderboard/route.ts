import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')

    // Return demo leaderboard for now
    // TODO: Implement real leaderboard from database
    const leaderboard = [
      { rank: 1, userId: '1', name: 'Pastor John', points: 1250, avatar: null },
      { rank: 2, userId: '2', name: 'Sister Mary', points: 980, avatar: null },
      { rank: 3, userId: '3', name: 'Brother Peter', points: 875, avatar: null },
      { rank: 4, userId: '4', name: 'Deacon James', points: 720, avatar: null },
      { rank: 5, userId: '5', name: 'Sister Grace', points: 650, avatar: null }
    ]
    
    return NextResponse.json({ leaderboard })
  } catch (error) {
    console.error('Leaderboard error:', error)
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 })
  }
}
