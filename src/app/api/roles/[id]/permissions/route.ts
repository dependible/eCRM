import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/roles/[id]/permissions - Get role permissions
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

    // Verify role belongs to user's client
    const role = await db.role.findFirst({
      where: { id, clientId: user.clientId }
    })

    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }

    const permissions = await db.rolePermission.findMany({
      where: { roleId: id },
      include: { permission: true }
    })

    return NextResponse.json({ 
      permissions: permissions.map(rp => rp.permission) 
    })
  } catch (error) {
    console.error('Error fetching role permissions:', error)
    return NextResponse.json({ error: 'Failed to fetch permissions' }, { status: 500 })
  }
}

// PUT /api/roles/[id]/permissions - Update role permissions (replace all)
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
    const { permissionIds } = body

    // Verify role exists and belongs to user's client
    const role = await db.role.findFirst({ 
      where: { id, clientId: user.clientId } 
    })
    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }

    // Delete existing permissions
    await db.rolePermission.deleteMany({
      where: { roleId: id }
    })

    // Create new permissions
    if (permissionIds && permissionIds.length > 0) {
      await db.rolePermission.createMany({
        data: permissionIds.map((permissionId: string) => ({
          roleId: id,
          permissionId
        }))
      })
    }

    // Return updated role with permissions
    const updated = await db.role.findUnique({
      where: { id },
      include: {
        rolePermissions: {
          include: { permission: true }
        }
      }
    })

    return NextResponse.json({ role: updated })
  } catch (error) {
    console.error('Error updating role permissions:', error)
    return NextResponse.json({ error: 'Failed to update permissions' }, { status: 500 })
  }
}
