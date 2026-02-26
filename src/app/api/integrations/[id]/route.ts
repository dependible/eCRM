import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/integrations/[id] - Get a single integration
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
    
    const integration = await db.integration.findUnique({
      where: { id, clientId: user.clientId },
      include: {
        syncHistory: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    })

    if (!integration) {
      return NextResponse.json({ error: 'Integration not found' }, { status: 404 })
    }

    return NextResponse.json({ integration })
  } catch (error) {
    console.error('Error fetching integration:', error)
    return NextResponse.json({ error: 'Failed to fetch integration' }, { status: 500 })
  }
}

// PUT /api/integrations/[id] - Update an integration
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
    const existing = await db.integration.findUnique({
      where: { id, clientId: user.clientId }
    })
    if (!existing) {
      return NextResponse.json({ error: 'Integration not found' }, { status: 404 })
    }
    
    const updateData: Record<string, unknown> = {}
    
    if (body.name) updateData.name = body.name
    if (body.config) updateData.config = JSON.stringify(body.config)
    if (body.credentials) updateData.credentials = JSON.stringify(body.credentials)
    if (body.status) updateData.status = body.status
    if (body.syncFrequency) updateData.syncFrequency = body.syncFrequency
    if (body.lastSyncAt) updateData.lastSyncAt = new Date(body.lastSyncAt)

    const integration = await db.integration.update({
      where: { id },
      data: updateData
    })

    return NextResponse.json({ integration })
  } catch (error) {
    console.error('Error updating integration:', error)
    return NextResponse.json({ error: 'Failed to update integration' }, { status: 500 })
  }
}

// DELETE /api/integrations/[id] - Delete an integration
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
    const existing = await db.integration.findUnique({
      where: { id, clientId: user.clientId }
    })
    if (!existing) {
      return NextResponse.json({ error: 'Integration not found' }, { status: 404 })
    }
    
    await db.integration.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting integration:', error)
    return NextResponse.json({ error: 'Failed to delete integration' }, { status: 500 })
  }
}
