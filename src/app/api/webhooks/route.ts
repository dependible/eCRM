import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { randomBytes } from 'crypto'
import { requireAuth } from '@/lib/auth'

// GET /api/webhooks - List all webhooks
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const webhooks = await db.webhook.findMany({
      where: { clientId: user.clientId },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ webhooks })
  } catch (error) {
    console.error('Error fetching webhooks:', error)
    return NextResponse.json({ error: 'Failed to fetch webhooks' }, { status: 500 })
  }
}

// POST /api/webhooks - Create a new webhook
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const body = await request.json()
    const { name, url, events, headers } = body

    // Generate a secret for webhook verification
    const secret = randomBytes(32).toString('hex')

    const webhook = await db.webhook.create({
      data: {
        clientId: user.clientId,
        name,
        url,
        secret,
        events: JSON.stringify(events || []),
        headers: headers ? JSON.stringify(headers) : null,
        isActive: true
      }
    })

    return NextResponse.json({ webhook })
  } catch (error) {
    console.error('Error creating webhook:', error)
    return NextResponse.json({ error: 'Failed to create webhook' }, { status: 500 })
  }
}
