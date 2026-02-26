import { db } from '@/lib/db'

export interface PermissionCheck {
  userId: string
  permission: string
  clientId?: string
}

/**
 * Check if a user has a specific permission
 */
export async function hasPermission({ userId, permission, clientId }: PermissionCheck): Promise<boolean> {
  try {
    // Get user's roles
    const userRoles = await db.userRole.findMany({
      where: { 
        userId,
        ...(clientId ? { clientId } : {})
      },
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

    // Check if any role has the permission
    for (const ur of userRoles) {
      const hasPermission = ur.role.rolePermissions.some(
        rp => rp.permission.name === permission
      )
      if (hasPermission) return true
    }

    // Check legacy role field for backwards compatibility
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { role: true }
    })

    // Admin/super_admin legacy roles get all permissions
    if (user?.role === 'admin' || user?.role === 'super_admin') {
      return true
    }

    return false
  } catch (error) {
    console.error('Permission check error:', error)
    return false
  }
}

/**
 * Check if user has any of the specified permissions
 */
export async function hasAnyPermission(userId: string, permissions: string[], clientId?: string): Promise<boolean> {
  for (const permission of permissions) {
    if (await hasPermission({ userId, permission, clientId })) {
      return true
    }
  }
  return false
}

/**
 * Check if user has all of the specified permissions
 */
export async function hasAllPermissions(userId: string, permissions: string[], clientId?: string): Promise<boolean> {
  for (const permission of permissions) {
    if (!(await hasPermission({ userId, permission, clientId }))) {
      return false
    }
  }
  return true
}

/**
 * Get all permissions for a user
 */
export async function getUserPermissions(userId: string, clientId?: string): Promise<string[]> {
  try {
    const userRoles = await db.userRole.findMany({
      where: { 
        userId,
        ...(clientId ? { clientId } : {})
      },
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

    const permissions = new Set<string>()

    for (const ur of userRoles) {
      for (const rp of ur.role.rolePermissions) {
        permissions.add(rp.permission.name)
      }
    }

    // Check legacy role for admin
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { role: true }
    })

    if (user?.role === 'admin' || user?.role === 'super_admin') {
      // Get all permissions
      const allPermissions = await db.permission.findMany()
      allPermissions.forEach(p => permissions.add(p.name))
    }

    return [...permissions]
  } catch (error) {
    console.error('Error getting user permissions:', error)
    return []
  }
}

/**
 * Get user's roles
 */
export async function getUserRoles(userId: string, clientId?: string) {
  try {
    const userRoles = await db.userRole.findMany({
      where: { 
        userId,
        ...(clientId ? { clientId } : {})
      },
      include: {
        role: true
      }
    })

    return userRoles.map(ur => ur.role)
  } catch (error) {
    console.error('Error getting user roles:', error)
    return []
  }
}

/**
 * Middleware helper to require permission
 * Returns user if has permission, null otherwise
 */
export async function requirePermission(
  userId: string | null | undefined,
  permission: string,
  clientId?: string
): Promise<{ authorized: boolean; user?: { id: string; name: string; email: string } }> {
  if (!userId) {
    return { authorized: false }
  }

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, clientId: true }
  })

  if (!user) {
    return { authorized: false }
  }

  const authorized = await hasPermission({ 
    userId, 
    permission, 
    clientId: clientId || user.clientId 
  })

  return { authorized, user: authorized ? user : undefined }
}
