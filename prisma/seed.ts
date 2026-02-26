import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Create permissions
  const permissions = [
    // Convert permissions
    { name: 'converts.read', displayName: 'View Converts', category: 'converts' },
    { name: 'converts.create', displayName: 'Create Converts', category: 'converts' },
    { name: 'converts.update', displayName: 'Update Converts', category: 'converts' },
    { name: 'converts.delete', displayName: 'Delete Converts', category: 'converts' },
    { name: 'converts.assign', displayName: 'Assign Converts', category: 'converts' },
    
    // User permissions
    { name: 'users.read', displayName: 'View Users', category: 'users' },
    { name: 'users.create', displayName: 'Create Users', category: 'users' },
    { name: 'users.update', displayName: 'Update Users', category: 'users' },
    { name: 'users.delete', displayName: 'Delete Users', category: 'users' },
    
    // Task permissions
    { name: 'tasks.read', displayName: 'View Tasks', category: 'tasks' },
    { name: 'tasks.create', displayName: 'Create Tasks', category: 'tasks' },
    { name: 'tasks.update', displayName: 'Update Tasks', category: 'tasks' },
    { name: 'tasks.delete', displayName: 'Delete Tasks', category: 'tasks' },
    
    // Alert permissions
    { name: 'alerts.read', displayName: 'View Alerts', category: 'alerts' },
    { name: 'alerts.manage', displayName: 'Manage Alerts', category: 'alerts' },
    
    // Settings permissions
    { name: 'settings.read', displayName: 'View Settings', category: 'settings' },
    { name: 'settings.update', displayName: 'Update Settings', category: 'settings' },
    
    // Reports permissions
    { name: 'reports.read', displayName: 'View Reports', category: 'reports' },
    { name: 'reports.export', displayName: 'Export Reports', category: 'reports' },
    
    // Analytics permissions
    { name: 'analytics.read', displayName: 'View Analytics', category: 'analytics' },
    
    // Sequence permissions
    { name: 'sequences.read', displayName: 'View Sequences', category: 'sequences' },
    { name: 'sequences.create', displayName: 'Create Sequences', category: 'sequences' },
    { name: 'sequences.update', displayName: 'Update Sequences', category: 'sequences' },
    { name: 'sequences.delete', displayName: 'Delete Sequences', category: 'sequences' },
    
    // Playbook permissions
    { name: 'playbooks.read', displayName: 'View Playbooks', category: 'playbooks' },
    { name: 'playbooks.create', displayName: 'Create Playbooks', category: 'playbooks' },
    { name: 'playbooks.update', displayName: 'Update Playbooks', category: 'playbooks' },
    { name: 'playbooks.delete', displayName: 'Delete Playbooks', category: 'playbooks' },
    
    // Integration permissions
    { name: 'integrations.read', displayName: 'View Integrations', category: 'integrations' },
    { name: 'integrations.manage', displayName: 'Manage Integrations', category: 'integrations' },
    
    // Roles permissions
    { name: 'roles.read', displayName: 'View Roles', category: 'roles' },
    { name: 'roles.manage', displayName: 'Manage Roles', category: 'roles' },
    
    // Bulk operations
    { name: 'bulk.import', displayName: 'Bulk Import', category: 'bulk' },
    { name: 'bulk.export', displayName: 'Bulk Export', category: 'bulk' },
    { name: 'bulk.actions', displayName: 'Bulk Actions', category: 'bulk' },
    
    // Super admin
    { name: '*', displayName: 'Full Access', category: 'admin' },
  ]

  console.log('Creating permissions...')
  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { name: perm.name },
      update: { displayName: perm.displayName, category: perm.category },
      create: perm
    })
  }

  // Create client (church)
  console.log('Creating client...')
  const client = await prisma.client.upsert({
    where: { slug: 'grace-community-church' },
    update: {},
    create: {
      name: 'Grace Community Church',
      slug: 'grace-community-church',
      config: JSON.stringify({
        timezone: 'Africa/Lagos',
        currency: 'NGN',
        dateFormat: 'DD/MM/YYYY'
      })
    }
  })

  // Create roles
  console.log('Creating roles...')
  
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: { displayName: 'Administrator', isSystem: true },
    create: {
      clientId: client.id,
      name: 'admin',
      displayName: 'Administrator',
      description: 'Full administrative access',
      isSystem: true
    }
  })

  const pastorRole = await prisma.role.upsert({
    where: { name: 'pastor' },
    update: { displayName: 'Pastor', isSystem: true },
    create: {
      clientId: client.id,
      name: 'pastor',
      displayName: 'Pastor',
      description: 'Church leadership with full oversight',
      isSystem: true
    }
  })

  const workerRole = await prisma.role.upsert({
    where: { name: 'worker' },
    update: { displayName: 'Follow-up Worker', isSystem: true },
    create: {
      clientId: client.id,
      name: 'worker',
      displayName: 'Follow-up Worker',
      description: 'Follow-up and care for converts',
      isSystem: true
    }
  })

  const viewerRole = await prisma.role.upsert({
    where: { name: 'viewer' },
    update: { displayName: 'Viewer', isSystem: true },
    create: {
      clientId: client.id,
      name: 'viewer',
      displayName: 'Viewer',
      description: 'Read-only access',
      isSystem: true
    }
  })

  // Assign permissions to roles
  console.log('Assigning permissions to roles...')

  // Admin gets all permissions
  const allPermissions = await prisma.permission.findMany()
  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: perm.id }
    })
  }

  // Pastor gets most permissions except some admin functions
  const pastorPermissions = allPermissions.filter(p => 
    !p.name.includes('.delete') && p.name !== '*' && p.name !== 'roles.manage'
  )
  for (const perm of pastorPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: pastorRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: pastorRole.id, permissionId: perm.id }
    })
  }

  // Worker gets basic permissions
  const workerPermissions = allPermissions.filter(p => 
    ['converts.read', 'converts.create', 'converts.update', 'converts.assign',
     'tasks.read', 'tasks.create', 'tasks.update',
     'alerts.read', 'alerts.manage',
     'reports.read', 'analytics.read',
     'sequences.read', 'playbooks.read'].includes(p.name)
  )
  for (const perm of workerPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: workerRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: workerRole.id, permissionId: perm.id }
    })
  }

  // Viewer gets read-only permissions
  const viewerPermissions = allPermissions.filter(p => 
    p.name.includes('.read')
  )
  for (const perm of viewerPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: viewerRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: viewerRole.id, permissionId: perm.id }
    })
  }

  // Create admin user
  console.log('Creating admin user...')
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@2024!Secure'
  const hashedPassword = await bcrypt.hash(adminPassword, 12)

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@grace.church' },
    update: {
      password: hashedPassword,
      isActive: true
    },
    create: {
      clientId: client.id,
      email: 'admin@grace.church',
      name: 'System Administrator',
      password: hashedPassword,
      role: 'admin',
      isActive: true
    }
  })

  // Assign admin role to admin user
  const existingAdminRole = await prisma.userRole.findFirst({
    where: { userId: adminUser.id, roleId: adminRole.id }
  })
  if (!existingAdminRole) {
    await prisma.userRole.create({
      data: {
        userId: adminUser.id,
        roleId: adminRole.id,
        clientId: client.id
      }
    })
  }

  // Create demo worker user
  const workerPassword = 'Worker@2024!Demo'
  const hashedWorkerPassword = await bcrypt.hash(workerPassword, 12)

  const workerUser = await prisma.user.upsert({
    where: { email: 'worker1@grace.church' },
    update: {
      password: hashedWorkerPassword,
      isActive: true
    },
    create: {
      clientId: client.id,
      email: 'worker1@grace.church',
      name: 'John Worker',
      password: hashedWorkerPassword,
      role: 'worker',
      isActive: true
    }
  })

  // Assign worker role to demo worker user
  const existingWorkerRole = await prisma.userRole.findFirst({
    where: { userId: workerUser.id, roleId: workerRole.id }
  })
  if (!existingWorkerRole) {
    await prisma.userRole.create({
      data: {
        userId: workerUser.id,
        roleId: workerRole.id,
        clientId: client.id
      }
    })
  }

  // Create default convert sources
  console.log('Creating default sources...')
  const sources = [
    { name: 'Sunday Service', color: '#3B82F6', description: 'Sunday morning service' },
    { name: 'Revival Meeting', color: '#10B981', description: 'Special revival services' },
    { name: 'Outreach', color: '#F59E0B', description: 'Community outreach programs' },
    { name: 'Online', color: '#8B5CF6', description: 'Online/digital engagement' },
    { name: 'Referral', color: '#EC4899', description: 'Member referrals' },
  ]

  for (const source of sources) {
    const existing = await prisma.convertSource.findFirst({
      where: { clientId: client.id, name: source.name }
    })
    if (!existing) {
      await prisma.convertSource.create({
        data: {
          clientId: client.id,
          ...source
        }
      })
    }
  }

  // Create default tags
  console.log('Creating default tags...')
  const tags = [
    { name: 'New Convert', color: '#10B981' },
    { name: 'Needs Baptism', color: '#3B82F6' },
    { name: 'Needs Follow-up', color: '#F59E0B' },
    { name: 'At Risk', color: '#EF4444' },
    { name: 'Active', color: '#22C55E' },
    { name: 'VIP', color: '#8B5CF6' },
  ]

  for (const tag of tags) {
    const existing = await prisma.convertTag.findFirst({
      where: { clientId: client.id, name: tag.name }
    })
    if (!existing) {
      await prisma.convertTag.create({
        data: {
          clientId: client.id,
          ...tag
        }
      })
    }
  }

  console.log('Seed completed successfully!')
  console.log('')
  console.log('===========================================')
  console.log('Admin credentials:')
  console.log('  Email: admin@grace.church')
  console.log('  Password: Admin@2024!Secure')
  console.log('')
  console.log('Demo worker credentials:')
  console.log('  Email: worker1@grace.church')
  console.log('  Password: Worker@2024!Demo')
  console.log('===========================================')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
