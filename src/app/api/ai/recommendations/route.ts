import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'

// GET /api/ai/recommendations - Get recommendations for a convert
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { searchParams } = new URL(request.url)
    const convertId = searchParams.get('convertId')

    if (!convertId) {
      return NextResponse.json({ error: 'convertId is required' }, { status: 400 })
    }

    // Return simulated recommendations for now
    // TODO: Implement real AI-powered recommendations
    const recommendations = {
      convertId,
      recommendations: [
        {
          type: 'contact',
          priority: 'high',
          action: 'Schedule follow-up call',
          reason: 'No contact in 14 days',
          suggestedDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        },
        {
          type: 'engagement',
          priority: 'medium',
          action: 'Invite to foundation class',
          reason: 'New convert stage, no class enrollment',
          suggestedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    }

    return NextResponse.json({ recommendations })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate recommendations' }, { status: 500 })
  }
}
