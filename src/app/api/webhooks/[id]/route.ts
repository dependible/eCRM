import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/webhooks/[id] - Get a single webhook
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult
    const { id } = await params
    
    const webhook = await db.webhook.findUnique({
      where: { id, clientId: user.clientId },
      include: {
        deliveries: {
          orderBy: { createdAt: 'desc' },
          take: 20
        }
      }
    })

    if (!webhook) {
      return NextResponse.json({ error: 'Webhook not found' }, { status: 404 })
    }

    return NextResponse.json({ webhook })
  } catch (error) {
    console.error('Error fetching webhook:', error)
    return NextResponse.json({ error: 'Failed to fetch webhook' }, { status: 500 })
  }
}

// PUT /api/webhooks/[id] - Update a webhook
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult
    const { id } = await params
    const body = await request.json()
    
    // Check ownership
    const existing = await db.webhook.findUnique({
      where: { id, clientId: user.clientId }
    })
    if (!existing) {
      return NextResponse.json({ error: 'Webhook not found' }, { status: 404 })
    }
    
    const updateData: Record<string, unknown> = {}
    
    if (body.name) updateData.name = body.name
    if (body.url) updateData.url = body.url
    if (body.events) updateData.events = JSON.stringify(body.events)
    if (body.headers) updateData.headers = JSON.stringify(body.headers)
    if (typeof body.isActive === 'boolean') updateData.isActive = body.isActive

    const webhook = await db.webhook.update({
      where: { id },
      data: updateData
    })

    return NextResponse.json({ webhook })
  } catch (error) {
    console.error('Error updating webhook:', error)
    return NextResponse.json({ error: 'Failed to update webhook' }, { status: 500 })
  }
}

// DELETE /api/webhooks/[id] - Delete a webhook
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult
    const { id } = await params
    
    // Check ownership
    const existing = await db.webhook.findUnique({
      where: { id, clientId: user.clientId }
    })
    if (!existing) {
      return NextResponse.json({ error: 'Webhook not found' }, { status: 404 })
    }
    
    await db.webhook.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting webhook:', error)
    return NextResponse.json({ error: 'Failed to delete webhook' }, { status: 500 })
  }
}
