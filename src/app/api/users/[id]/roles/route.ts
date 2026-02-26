import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/users/[id]/roles - Get user's roles and permissions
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

    // Verify user belongs to same client
    const targetUser = await db.user.findFirst({
      where: { id, clientId: user.clientId }
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const userRoles = await db.userRole.findMany({
      where: { userId: id },
      include: {
        role: {
          include: {
            rolePermissions: {
              include: { permission: true }
            }
          }
        }
      }
    })

    // Extract unique permissions from all roles
    const permissions = new Set<string>()
    const roles = userRoles.map(ur => ur.role)
    
    roles.forEach(role => {
      role.rolePermissions.forEach(rp => {
        permissions.add(rp.permission.name)
      })
    })

    return NextResponse.json({ 
      roles: userRoles.map(ur => ({
        id: ur.role.id,
        name: ur.role.name,
        displayName: ur.role.displayName,
        assignedAt: ur.createdAt
      })),
      permissions: [...permissions]
    })
  } catch (error) {
    console.error('Error fetching user roles:', error)
    return NextResponse.json({ error: 'Failed to fetch user roles' }, { status: 500 })
  }
}

// POST /api/users/[id]/roles - Assign role to user
export async function POST(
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
    const { roleId } = body

    // Verify user belongs to same client
    const targetUser = await db.user.findFirst({
      where: { id, clientId: user.clientId }
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check if assignment already exists
    const existing = await db.userRole.findFirst({
      where: { userId: id, roleId }
    })

    if (existing) {
      return NextResponse.json({ error: 'Role already assigned to user' }, { status: 400 })
    }

    const userRole = await db.userRole.create({
      data: {
        userId: id,
        roleId,
        clientId: user.clientId
      },
      include: {
        role: true
      }
    })

    return NextResponse.json({ userRole })
  } catch (error) {
    console.error('Error assigning role:', error)
    return NextResponse.json({ error: 'Failed to assign role' }, { status: 500 })
  }
}

// DELETE /api/users/[id]/roles - Remove role from user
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
    const { searchParams } = new URL(request.url)
    const roleId = searchParams.get('roleId')

    if (!roleId) {
      return NextResponse.json({ error: 'roleId is required' }, { status: 400 })
    }

    // Verify user belongs to same client
    const targetUser = await db.user.findFirst({
      where: { id, clientId: user.clientId }
    })

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    await db.userRole.deleteMany({
      where: { userId: id, roleId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing role:', error)
    return NextResponse.json({ error: 'Failed to remove role' }, { status: 500 })
  }
}
