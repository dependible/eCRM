import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/api-keys/[id] - Get a single API key (without full key)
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
    
    const apiKey = await db.apiKey.findUnique({
      where: { id, clientId: user.clientId },
      select: {
        id: true,
        name: true,
        key: false,
        scopes: true,
        rateLimit: true,
        lastUsedAt: true,
        expiresAt: true,
        isActive: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!apiKey) {
      return NextResponse.json({ error: 'API key not found' }, { status: 404 })
    }

    return NextResponse.json({ apiKey })
  } catch (error) {
    console.error('Error fetching API key:', error)
    return NextResponse.json({ error: 'Failed to fetch API key' }, { status: 500 })
  }
}

// PUT /api/api-keys/[id] - Update an API key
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
    const existing = await db.apiKey.findUnique({
      where: { id, clientId: user.clientId }
    })
    if (!existing) {
      return NextResponse.json({ error: 'API key not found' }, { status: 404 })
    }
    
    const updateData: Record<string, unknown> = {}
    
    if (body.name) updateData.name = body.name
    if (body.scopes) updateData.scopes = JSON.stringify(body.scopes)
    if (body.rateLimit) updateData.rateLimit = body.rateLimit
    if (typeof body.isActive === 'boolean') updateData.isActive = body.isActive
    if (body.expiresAt) updateData.expiresAt = new Date(body.expiresAt)

    const apiKey = await db.apiKey.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        key: false,
        scopes: true,
        rateLimit: true,
        lastUsedAt: true,
        expiresAt: true,
        isActive: true,
        updatedAt: true
      }
    })

    return NextResponse.json({ apiKey })
  } catch (error) {
    console.error('Error updating API key:', error)
    return NextResponse.json({ error: 'Failed to update API key' }, { status: 500 })
  }
}

// DELETE /api/api-keys/[id] - Delete (revoke) an API key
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
    const existing = await db.apiKey.findUnique({
      where: { id, clientId: user.clientId }
    })
    if (!existing) {
      return NextResponse.json({ error: 'API key not found' }, { status: 404 })
    }
    
    await db.apiKey.delete({
      where: { id }
    })

    return NextResponse.json({ success: true, message: 'API key revoked' })
  } catch (error) {
    console.error('Error deleting API key:', error)
    return NextResponse.json({ error: 'Failed to revoke API key' }, { status: 500 })
  }
}
