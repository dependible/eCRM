import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params
    const body = await request.json()
    
    const source = await db.convertSource.update({
      where: { id, clientId: user.clientId },
      data: {
        name: body.name,
        description: body.description || null,
        color: body.color,
        icon: body.icon || null,
        isActive: body.isActive ?? true
      }
    })

    return NextResponse.json({ source })
  } catch (error) {
    console.error('Update source error:', error)
    return NextResponse.json({ error: 'Failed to update source' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params
    
    await db.convertSource.delete({ where: { id, clientId: user.clientId } })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete source error:', error)
    return NextResponse.json({ error: 'Failed to delete source' }, { status: 500 })
  }
}
