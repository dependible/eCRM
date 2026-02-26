import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// Default permissions to seed if they don't exist
const DEFAULT_PERMISSIONS = [
  // Convert permissions
  { name: 'converts.read', displayName: 'View Converts', category: 'converts', description: 'View convert profiles and list' },
  { name: 'converts.create', displayName: 'Create Converts', category: 'converts', description: 'Add new converts' },
  { name: 'converts.update', displayName: 'Edit Converts', category: 'converts', description: 'Edit convert information' },
  { name: 'converts.delete', displayName: 'Delete Converts', category: 'converts', description: 'Remove converts from system' },
  
  // Task permissions
  { name: 'tasks.read', displayName: 'View Tasks', category: 'tasks', description: 'View tasks and assignments' },
  { name: 'tasks.create', displayName: 'Create Tasks', category: 'tasks', description: 'Create new tasks' },
  { name: 'tasks.update', displayName: 'Edit Tasks', category: 'tasks', description: 'Edit task details' },
  { name: 'tasks.delete', displayName: 'Delete Tasks', category: 'tasks', description: 'Remove tasks' },
  { name: 'tasks.assign', displayName: 'Assign Tasks', category: 'tasks', description: 'Assign tasks to users' },
  
  // Alert permissions
  { name: 'alerts.read', displayName: 'View Alerts', category: 'alerts', description: 'View alerts and notifications' },
  { name: 'alerts.acknowledge', displayName: 'Acknowledge Alerts', category: 'alerts', description: 'Acknowledge alerts' },
  { name: 'alerts.resolve', displayName: 'Resolve Alerts', category: 'alerts', description: 'Mark alerts as resolved' },
  { name: 'alerts.manage', displayName: 'Manage Alert Rules', category: 'alerts', description: 'Configure alert rules' },
  
  // Sequence/Workflow permissions
  { name: 'sequences.read', displayName: 'View Sequences', category: 'workflows', description: 'View automation sequences' },
  { name: 'sequences.create', displayName: 'Create Sequences', category: 'workflows', description: 'Create automation sequences' },
  { name: 'sequences.update', displayName: 'Edit Sequences', category: 'workflows', description: 'Edit automation sequences' },
  { name: 'sequences.delete', displayName: 'Delete Sequences', category: 'workflows', description: 'Remove automation sequences' },
  { name: 'sequences.execute', displayName: 'Execute Sequences', category: 'workflows', description: 'Manually trigger sequences' },
  
  // Communication permissions
  { name: 'messages.send', displayName: 'Send Messages', category: 'communications', description: 'Send SMS, email, WhatsApp' },
  { name: 'messages.templates', displayName: 'Manage Templates', category: 'communications', description: 'Create and edit message templates' },
  { name: 'messages.bulk', displayName: 'Bulk Messaging', category: 'communications', description: 'Send bulk messages' },
  
  // Analytics & Reports
  { name: 'analytics.read', displayName: 'View Analytics', category: 'analytics', description: 'View dashboards and reports' },
  { name: 'analytics.export', displayName: 'Export Reports', category: 'analytics', description: 'Export data and reports' },
  
  // User management
  { name: 'users.read', displayName: 'View Users', category: 'users', description: 'View user profiles' },
  { name: 'users.create', displayName: 'Create Users', category: 'users', description: 'Add new users' },
  { name: 'users.update', displayName: 'Edit Users', category: 'users', description: 'Edit user information' },
  { name: 'users.delete', displayName: 'Delete Users', category: 'users', description: 'Remove users' },
  
  // Settings
  { name: 'settings.read', displayName: 'View Settings', category: 'settings', description: 'View system settings' },
  { name: 'settings.update', displayName: 'Edit Settings', category: 'settings', description: 'Modify system settings' },
  
  // Integration permissions
  { name: 'integrations.read', displayName: 'View Integrations', category: 'integrations', description: 'View integrations' },
  { name: 'integrations.manage', displayName: 'Manage Integrations', category: 'integrations', description: 'Configure integrations' },
  { name: 'integrations.apikeys', displayName: 'Manage API Keys', category: 'integrations', description: 'Create and manage API keys' },
  
  // Spiritual growth
  { name: 'classes.manage', displayName: 'Manage Classes', category: 'growth', description: 'Manage foundation classes' },
  { name: 'fellowships.manage', displayName: 'Manage Fellowships', category: 'growth', description: 'Manage fellowships' },
  { name: 'milestones.manage', displayName: 'Manage Milestones', category: 'growth', description: 'Configure milestones' },
]

// GET /api/permissions - List all permissions (with auto-seeding)
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }

  try {
    let permissions = await db.permission.findMany({
      orderBy: [
        { category: 'asc' },
        { name: 'asc' }
      ]
    })

    // Seed default permissions if none exist
    if (permissions.length === 0) {
      await db.permission.createMany({
        data: DEFAULT_PERMISSIONS
      })
      
      permissions = await db.permission.findMany({
        orderBy: [
          { category: 'asc' },
          { name: 'asc' }
        ]
      })
    }

    // Group by category
    const grouped = permissions.reduce((acc, p) => {
      if (!acc[p.category]) {
        acc[p.category] = []
      }
      acc[p.category].push(p)
      return acc
    }, {} as Record<string, typeof permissions>)

    return NextResponse.json({ 
      permissions,
      grouped,
      categories: [...new Set(permissions.map(p => p.category))]
    })
  } catch (error) {
    console.error('Error fetching permissions:', error)
    return NextResponse.json({ error: 'Failed to fetch permissions' }, { status: 500 })
  }
}
