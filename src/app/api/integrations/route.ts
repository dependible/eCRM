import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/integrations - List all integrations
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const integrations = await db.integration.findMany({
      where: { clientId: user.clientId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ integrations })
  } catch (error) {
    console.error('Error fetching integrations:', error)
    return NextResponse.json({ error: 'Failed to fetch integrations' }, { status: 500 })
  }
}

// POST /api/integrations - Create a new integration
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const body = await request.json()
    const { type, name, config, credentials, syncFrequency } = body

    const integration = await db.integration.create({
      data: {
        clientId: user.clientId,
        type,
        name,
        config: JSON.stringify(config || {}),
        credentials: credentials ? JSON.stringify(credentials) : null,
        syncFrequency,
        status: 'pending'
      }
    })

    return NextResponse.json({ integration })
  } catch (error) {
    console.error('Error creating integration:', error)
    return NextResponse.json({ error: 'Failed to create integration' }, { status: 500 })
  }
}
