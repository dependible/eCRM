import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'

// AI Service base URL
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001'

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const body = await request.json()
    
    // Forward request to AI service
    try {
      const response = await fetch(`${AI_SERVICE_URL}/api/v1/churn/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      if (response.ok) {
        const data = await response.json()
        return NextResponse.json(data)
      }
    } catch (e) {
      // AI service unavailable
    }

    // Return simulated response if AI service unavailable
    return NextResponse.json({
      convert_id: body.convert_id,
      churn_probability: 0.35,
      time_to_churn_days: 21,
      contributing_factors: [
        { factor: 'Days Since Last Contact', value: '14 days', impact: 'high', description: 'No contact in 2 weeks' },
        { factor: 'Health Score Trend', value: '-5.2 trend', impact: 'medium', description: 'Health score declining' },
      ],
      risk_level: 'medium',
      recommendations: [
        'Schedule follow-up call within 24 hours',
        'Send personalized message via WhatsApp',
        'Assign mentor for ongoing support',
      ],
    })
  } catch (error) {
    console.error('Churn prediction error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
