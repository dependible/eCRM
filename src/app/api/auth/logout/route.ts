import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

// POST /api/auth/logout
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    
    // Create audit log for logout
    if (user) {
      await db.auditLog.create({
        data: {
          clientId: user.clientId,
          userId: user.id,
          action: 'logout',
          entityType: 'User',
          entityId: user.id,
          ipAddress: request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') ||
                     'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown'
        }
      })
    }

    const response = NextResponse.json({ success: true })
    
    // Clear auth cookies
    response.cookies.delete('auth_token')
    response.cookies.delete('refresh_token')

    return response
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
