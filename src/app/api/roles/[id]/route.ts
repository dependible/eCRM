import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/roles/[id] - Get a single role with permissions
export async function GET(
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

    const role = await db.role.findUnique({
      where: { id, clientId: user.clientId },
      include: {
        rolePermissions: {
          include: { permission: true }
        },
        _count: {
          select: { userRoles: true }
        }
      }
    })

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }

    return NextResponse.json({ role })
  } catch (error) {
    console.error('Error fetching role:', error)
    return NextResponse.json({ error: 'Failed to fetch role' }, { status: 500 })
  }
}

// PUT /api/roles/[id] - Update a role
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
    const { displayName, description } = body

    const role = await db.role.findFirst({ 
      where: { id, clientId: user.clientId } 
    })
    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }

    if (role.isSystem) {
      return NextResponse.json({ error: 'Cannot modify system roles' }, { status: 400 })
    }

    const updated = await db.role.update({
      where: { id },
      data: {
        displayName,
        description
      }
    })

    return NextResponse.json({ role: updated })
  } catch (error) {
    console.error('Error updating role:', error)
    return NextResponse.json({ error: 'Failed to update role' }, { status: 500 })
  }
}

// DELETE /api/roles/[id] - Delete a role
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

    const role = await db.role.findFirst({ 
      where: { id, clientId: user.clientId },
      include: { _count: { select: { userRoles: true } } }
    })

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }

    if (role.isSystem) {
      return NextResponse.json({ error: 'Cannot delete system roles' }, { status: 400 })
    }

    if (role._count.userRoles > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete role with assigned users. Remove users first.' 
      }, { status: 400 })
    }

    await db.role.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting role:', error)
    return NextResponse.json({ error: 'Failed to delete role' }, { status: 500 })
  }
}
