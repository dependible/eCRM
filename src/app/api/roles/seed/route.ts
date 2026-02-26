import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// Default system roles
const DEFAULT_ROLES = [
  {
    name: 'super_admin',
    displayName: 'Super Administrator',
    description: 'Full system access with all permissions',
    isSystem: true,
    permissions: ['all'] // Special marker for all permissions
  },
  {
    name: 'admin',
    displayName: 'Administrator',
    description: 'Administrative access with most permissions',
    isSystem: true,
    permissions: [
      'converts.read', 'converts.create', 'converts.update', 'converts.delete',
      'tasks.read', 'tasks.create', 'tasks.update', 'tasks.delete', 'tasks.assign',
      'alerts.read', 'alerts.acknowledge', 'alerts.resolve', 'alerts.manage',
      'sequences.read', 'sequences.create', 'sequences.update', 'sequences.delete', 'sequences.execute',
      'messages.send', 'messages.templates', 'messages.bulk',
      'analytics.read', 'analytics.export',
      'users.read', 'users.create', 'users.update',
      'settings.read', 'settings.update',
      'integrations.read', 'integrations.manage',
      'classes.manage', 'fellowships.manage', 'milestones.manage'
    ]
  },
  {
    name: 'pastor',
    displayName: 'Pastor',
    description: 'Church leadership with oversight capabilities',
    isSystem: true,
    permissions: [
      'converts.read', 'converts.create', 'converts.update',
      'tasks.read', 'tasks.create', 'tasks.update', 'tasks.assign',
      'alerts.read', 'alerts.acknowledge', 'alerts.resolve',
      'sequences.read', 'sequences.execute',
      'messages.send', 'messages.templates',
      'analytics.read', 'analytics.export',
      'users.read',
      'classes.manage', 'fellowships.manage', 'milestones.manage'
    ]
  },
  {
    name: 'zone_leader',
    displayName: 'Zone Leader',
    description: 'Manages a zone of converts and workers',
    isSystem: true,
    permissions: [
      'converts.read', 'converts.create', 'converts.update',
      'tasks.read', 'tasks.create', 'tasks.update', 'tasks.assign',
      'alerts.read', 'alerts.acknowledge', 'alerts.resolve',
      'sequences.read', 'sequences.execute',
      'messages.send',
      'analytics.read',
      'users.read'
    ]
  },
  {
    name: 'department_head',
    displayName: 'Department Head',
    description: 'Leads a department (e.g., Follow-up, Counseling)',
    isSystem: true,
    permissions: [
      'converts.read', 'converts.create', 'converts.update',
      'tasks.read', 'tasks.create', 'tasks.update', 'tasks.assign',
      'alerts.read', 'alerts.acknowledge', 'alerts.resolve',
      'messages.send', 'messages.templates',
      'analytics.read',
      'users.read'
    ]
  },
  {
    name: 'follow_up_worker',
    displayName: 'Follow-up Worker',
    description: 'Primary contact for assigned converts',
    isSystem: true,
    permissions: [
      'converts.read', 'converts.update',
      'tasks.read', 'tasks.create', 'tasks.update',
      'alerts.read', 'alerts.acknowledge',
      'sequences.read',
      'messages.send',
      'analytics.read'
    ]
  },
  {
    name: 'mentor',
    displayName: 'Mentor',
    description: 'Provides spiritual guidance to converts',
    isSystem: true,
    permissions: [
      'converts.read', 'converts.update',
      'tasks.read', 'tasks.update',
      'alerts.read',
      'messages.send'
    ]
  },
  {
    name: 'class_teacher',
    displayName: 'Class Teacher',
    description: 'Teaches foundation classes',
    isSystem: true,
    permissions: [
      'converts.read',
      'tasks.read', 'tasks.update',
      'classes.manage'
    ]
  },
  {
    name: 'fellowship_leader',
    displayName: 'Fellowship Leader',
    description: 'Leads a fellowship group',
    isSystem: true,
    permissions: [
      'converts.read', 'converts.update',
      'tasks.read', 'tasks.update',
      'messages.send',
      'fellowships.manage'
    ]
  },
  {
    name: 'member',
    displayName: 'Member',
    description: 'Basic church member with limited access',
    isSystem: true,
    permissions: [
      'converts.read',
      'tasks.read'
    ]
  },
  {
    name: 'viewer',
    displayName: 'Viewer',
    description: 'Read-only access to view information',
    isSystem: true,
    permissions: [
      'converts.read',
      'tasks.read',
      'analytics.read'
    ]
  }
]

// POST /api/roles/seed - Seed default roles
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    // Get all permissions
    const allPermissions = await db.permission.findMany()
    const permissionMap = new Map(allPermissions.map(p => [p.name, p.id]))

    const createdRoles = []

    for (const roleDef of DEFAULT_ROLES) {
      // Check if role already exists
      const existing = await db.role.findFirst({
        where: { name: roleDef.name, clientId: user.clientId }
      })

      if (existing) {
        createdRoles.push({ name: roleDef.name, status: 'exists', id: existing.id })
        continue
      }

      // Create role
      const role = await db.role.create({
        data: {
          clientId: user.clientId,
          name: roleDef.name,
          displayName: roleDef.displayName,
          description: roleDef.description,
          isSystem: roleDef.isSystem
        }
      })

      // Assign permissions
      if (roleDef.permissions.includes('all')) {
        // Assign all permissions
        await db.rolePermission.createMany({
          data: allPermissions.map(p => ({
            roleId: role.id,
            permissionId: p.id
          }))
        })
      } else {
        // Assign specific permissions
        const permissionIds = roleDef.permissions
          .map(pName => permissionMap.get(pName))
          .filter(id => id !== undefined) as string[]

        if (permissionIds.length > 0) {
          await db.rolePermission.createMany({
            data: permissionIds.map(permissionId => ({
              roleId: role.id,
              permissionId
            }))
          })
        }
      }

      createdRoles.push({ name: roleDef.name, status: 'created', id: role.id })
    }

    return NextResponse.json({ 
      message: 'Default roles seeded successfully',
      roles: createdRoles
    })
  } catch (error) {
    console.error('Error seeding roles:', error)
    return NextResponse.json({ error: 'Failed to seed roles' }, { status: 500 })
  }
}
