import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/roles - List all roles
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const roles = await db.role.findMany({
      where: { clientId: user.clientId },
      include: {
        _count: {
          select: {
            userRoles: true,
            rolePermissions: true
          }
        }
      },
      orderBy: [
        { isSystem: 'desc' },
        { name: 'asc' }
      ]
    })

    return NextResponse.json({ roles })
  } catch (error) {
    console.error('Error fetching roles:', error)
    return NextResponse.json({ error: 'Failed to fetch roles' }, { status: 500 })
  }
}

// POST /api/roles - Create a new role
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { name, displayName, description, permissionIds } = body

    // Check if role name already exists
    const existing = await db.role.findUnique({
      where: { name }
    })

    if (existing) {
      return NextResponse.json({ error: 'Role name already exists' }, { status: 400 })
    }

    // Create role with permissions
    const role = await db.role.create({
      data: {
        clientId: user.clientId,
        name,
        displayName,
        description,
        isSystem: false,
        rolePermissions: permissionIds ? {
          create: permissionIds.map((permissionId: string) => ({
            permissionId
          }))
        } : undefined
      },
      include: {
        rolePermissions: {
          include: { permission: true }
        }
      }
    })

    return NextResponse.json({ role })
  } catch (error) {
    console.error('Error creating role:', error)
    return NextResponse.json({ error: 'Failed to create role' }, { status: 500 })
  }
}
