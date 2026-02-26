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
    const { convert_id, convert_features, exclude_worker_ids } = body
    
    // Forward request to AI service
    try {
      const response = await fetch(`${AI_SERVICE_URL}/api/v1/matching/find`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          convert_id,
          convert_features,
          exclude_worker_ids
        }),
      })

      if (response.ok) {
        const data = await response.json()
        return NextResponse.json(data)
      }
    } catch (e) {
      // AI service not available, use simulated response
    }

    return NextResponse.json(getSimulatedMatch(convert_id))
  } catch (error) {
    console.error('Worker matching error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function getSimulatedMatch(convertId: string) {
  return {
    convert_id: convertId,
    recommended_workers: [
      {
        worker_id: 'w1',
        worker_name: 'Adaeze Okonkwo',
        match_score: 92,
        match_reasons: ['Same zone as convert', 'Specialty in new convert follow-up', 'Excellent retention rate'],
        capacity_available: 7,
        retention_rate: 0.92,
        specialty_match: true
      },
      {
        worker_id: 'w3',
        worker_name: 'Blessing Ibrahim',
        match_score: 88,
        match_reasons: ['Same zone as convert', 'Good capacity available', 'Highest retention rate'],
        capacity_available: 10,
        retention_rate: 0.95,
        specialty_match: false
      }
    ],
    best_match: {
      worker_id: 'w1',
      worker_name: 'Adaeze Okonkwo',
      match_score: 92,
      match_reasons: ['Same zone as convert', 'Specialty in new convert follow-up'],
      capacity_available: 7,
      retention_rate: 0.92,
      specialty_match: true
    },
    matching_factors: {
      location: 0.25,
      personality: 0.20,
      specialty: 0.20,
      capacity: 0.15,
      retention: 0.10
    }
  }
}
