import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth'

// GET /api/auth/session - Get current session
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    
    if (!user) {
      return NextResponse.json({ user: null, authenticated: false })
    }

    return NextResponse.json({
      user,
      authenticated: true
    })
  } catch (error) {
    console.error('Session error:', error)
    return NextResponse.json({ user: null, authenticated: false }, { status: 500 })
  }
}
