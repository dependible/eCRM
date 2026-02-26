'use client'

import { useState, useEffect, useCallback, ReactNode } from 'react'
import { useAppStore } from '@/store'

export interface PermissionState {
  permissions: string[]
  roles: { id: string; name: string; displayName: string }[]
  loading: boolean
  error: string | null
}

/**
 * Hook to check user permissions on the client side
 */
export function usePermissions() {
  const { user } = useAppStore()
  const [permissions, setPermissions] = useState<string[]>([])
  const [roles, setRoles] = useState<{ id: string; name: string; displayName: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchPermissions() {
      if (!user?.id) {
        setPermissions([])
        setRoles([])
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch(`/api/users/${user.id}/roles`)
        if (response.ok) {
          const data = await response.json()
          setPermissions(data.permissions || [])
          setRoles(data.roles || [])
        } else {
          setError('Failed to fetch permissions')
        }
      } catch {
        setError('Failed to fetch permissions')
      } finally {
        setLoading(false)
      }
    }

    fetchPermissions()
  }, [user?.id])

  // Check if user has a specific permission
  const hasPermission = useCallback((permission: string): boolean => {
    // Admin users have all permissions
    if (user?.role === 'admin' || user?.role === 'super_admin') {
      return true
    }
    return permissions.includes(permission)
  }, [permissions, user?.role])

  // Check if user has any of the specified permissions
  const hasAnyPermission = useCallback((perms: string[]): boolean => {
    if (user?.role === 'admin' || user?.role === 'super_admin') {
      return true
    }
    return perms.some(p => permissions.includes(p))
  }, [permissions, user?.role])

  // Check if user has all of the specified permissions
  const hasAllPermissions = useCallback((perms: string[]): boolean => {
    if (user?.role === 'admin' || user?.role === 'super_admin') {
      return true
    }
    return perms.every(p => permissions.includes(p))
  }, [permissions, user?.role])

  // Check if user has a specific role
  const hasRole = useCallback((roleName: string): boolean => {
    return roles.some(r => r.name === roleName)
  }, [roles])

  return {
    permissions,
    roles,
    loading,
    error,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    hasRole,
  }
}

/**
 * Hook for a simple permission check
 */
export function useHasPermission(permission: string): boolean {
  const { hasPermission } = usePermissions()
  return hasPermission(permission)
}

interface PermissionGateProps {
  permission?: string
  permissions?: string[]
  requireAll?: boolean
  fallback?: ReactNode
  children: ReactNode
}

/**
 * Permission gate component - renders children only if user has permission
 */
export function PermissionGate({ 
  permission, 
  permissions,
  requireAll = false,
  fallback = null,
  children 
}: PermissionGateProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions()

  if (permission && !hasPermission(permission)) {
    return <>{fallback}</>
  }

  if (permissions) {
    const hasAccess = requireAll 
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions)
    
    if (!hasAccess) {
      return <>{fallback}</>
    }
  }

  return <>{children}</>
}

interface RoleGateProps {
  role?: string
  roles?: string[]
  fallback?: ReactNode
  children: ReactNode
}

/**
 * Role gate component - renders children only if user has role
 */
export function RoleGate({ 
  role,
  roles,
  fallback = null,
  children 
}: RoleGateProps) {
  const { hasRole } = usePermissions()

  if (role && !hasRole(role)) {
    return <>{fallback}</>
  }

  if (roles && !roles.some(r => hasRole(r))) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
