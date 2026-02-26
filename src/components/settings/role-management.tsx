'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogTrigger 
} from '@/components/ui/dialog'
import { 
  Shield, Plus, Trash2, Edit2, Users, Loader2, RefreshCw, 
  CheckCircle, XCircle, Key, UserCog 
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Role {
  id: string
  name: string
  displayName: string
  description?: string | null
  isSystem: boolean
  createdAt: string
  _count?: {
    userRoles: number
    rolePermissions: number
  }
  rolePermissions?: { permission: Permission }[]
}

interface Permission {
  id: string
  name: string
  displayName: string
  category: string
  description?: string | null
}

interface UserWithRoles {
  id: string
  name: string
  email: string
  role: string
  userRoles?: { role: { id: string; name: string } }[]
}

interface RoleManagerProps {
  clientId: string
}

export function RoleManager({ clientId }: RoleManagerProps) {
  const [roles, setRoles] = useState<Role[]>([])
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [permissionsByCategory, setPermissionsByCategory] = useState<Record<string, Permission[]>>({})
  const [users, setUsers] = useState<UserWithRoles[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isAssignOpen, setIsAssignOpen] = useState(false)
  
  const [newRole, setNewRole] = useState({ name: '', displayName: '', description: '' })
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([])

  const { toast } = useToast()

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [rolesRes, permissionsRes, usersRes] = await Promise.all([
        fetch(`/api/roles?clientId=${clientId}`),
        fetch('/api/permissions'),
        fetch(`/api/users?clientId=${clientId}`)
      ])

      const rolesData = await rolesRes.json()
      const permissionsData = await permissionsRes.json()
      const usersData = await usersRes.json()

      setRoles(rolesData.roles || [])
      setPermissions(permissionsData.permissions || [])
      setPermissionsByCategory(permissionsData.grouped || {})
      setUsers(usersData.users || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
      toast({
        title: 'Error',
        description: 'Failed to load role data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [clientId, toast])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleCreateRole = async () => {
    if (!newRole.name || !newRole.displayName) {
      toast({
        title: 'Validation Error',
        description: 'Name and display name are required',
        variant: 'destructive'
      })
      return
    }

    try {
      setSaving(true)
      const response = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          name: newRole.name.toLowerCase().replace(/\s+/g, '_'),
          displayName: newRole.displayName,
          description: newRole.description,
          permissionIds: selectedPermissions
        })
      })

      if (response.ok) {
        const data = await response.json()
        setRoles(prev => [...prev, data.role])
        setIsCreateOpen(false)
        setNewRole({ name: '', displayName: '', description: '' })
        setSelectedPermissions([])
        toast({
          title: 'Success',
          description: 'Role created successfully'
        })
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create role')
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create role',
        variant: 'destructive'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteRole = async (roleId: string) => {
    if (!confirm('Are you sure you want to delete this role?')) return

    try {
      const response = await fetch(`/api/roles/${roleId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setRoles(prev => prev.filter(r => r.id !== roleId))
        toast({
          title: 'Success',
          description: 'Role deleted'
        })
      } else {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete role')
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      })
    }
  }

  const handleUpdatePermissions = async (roleId: string) => {
    try {
      setSaving(true)
      const response = await fetch(`/api/roles/${roleId}/permissions`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissionIds: selectedPermissions })
      })

      if (response.ok) {
        const data = await response.json()
        setRoles(prev => prev.map(r => r.id === roleId ? data.role : r))
        toast({
          title: 'Success',
          description: 'Permissions updated'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update permissions',
        variant: 'destructive'
      })
    } finally {
      setSaving(false)
    }
  }

  const handleAssignRoles = async () => {
    if (!selectedUserId) return

    try {
      setSaving(true)
      // Remove existing roles first, then assign new ones
      const user = users.find(u => u.id === selectedUserId)
      
      // Assign new roles
      for (const roleId of selectedRoleIds) {
        await fetch(`/api/users/${selectedUserId}/roles`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ roleId, clientId })
        })
      }

      toast({
        title: 'Success',
        description: 'Roles assigned successfully'
      })
      setIsAssignOpen(false)
      fetchData()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to assign roles',
        variant: 'destructive'
      })
    } finally {
      setSaving(false)
    }
  }

  const openEditPermissions = (role: Role) => {
    setSelectedRole(role)
    setSelectedPermissions(role.rolePermissions?.map(rp => rp.permission.id) || [])
    setIsEditOpen(true)
  }

  const openAssignRoles = (user: UserWithRoles) => {
    setSelectedUserId(user.id)
    setSelectedRoleIds(user.userRoles?.map(ur => ur.role.id) || [])
    setIsAssignOpen(true)
  }

  const togglePermission = (permissionId: string) => {
    setSelectedPermissions(prev => 
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    )
  }

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds(prev =>
      prev.includes(roleId)
        ? prev.filter(id => id !== roleId)
        : [...prev, roleId]
    )
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Role & Permission Management
              </CardTitle>
              <CardDescription>Configure roles and assign permissions</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={fetchData}>
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Role
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Create New Role</DialogTitle>
                    <DialogDescription>Define a new role with specific permissions</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Role Name (ID)</Label>
                        <Input
                          id="name"
                          value={newRole.name}
                          onChange={e => setNewRole(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="e.g., zone_leader"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="displayName">Display Name</Label>
                        <Input
                          id="displayName"
                          value={newRole.displayName}
                          onChange={e => setNewRole(prev => ({ ...prev, displayName: e.target.value }))}
                          placeholder="e.g., Zone Leader"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Input
                        id="description"
                        value={newRole.description}
                        onChange={e => setNewRole(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Brief description of this role"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Permissions</Label>
                      <ScrollArea className="h-[300px] border rounded-lg p-4">
                        {Object.entries(permissionsByCategory).map(([category, perms]) => (
                          <div key={category} className="mb-4">
                            <h4 className="font-medium capitalize mb-2">{category}</h4>
                            <div className="grid grid-cols-2 gap-2">
                              {perms.map(permission => (
                                <label key={permission.id} className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-muted">
                                  <Checkbox
                                    checked={selectedPermissions.includes(permission.id)}
                                    onCheckedChange={() => togglePermission(permission.id)}
                                  />
                                  <div className="flex-1">
                                    <p className="text-sm font-medium">{permission.displayName}</p>
                                    <p className="text-xs text-muted-foreground">{permission.description}</p>
                                  </div>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </ScrollArea>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateRole} disabled={saving}>
                      {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Create Role
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="roles">
            <TabsList className="mb-4">
              <TabsTrigger value="roles">
                <Shield className="h-4 w-4 mr-2" />
                Roles
              </TabsTrigger>
              <TabsTrigger value="users">
                <Users className="h-4 w-4 mr-2" />
                User Assignments
              </TabsTrigger>
            </TabsList>

            <TabsContent value="roles">
              <div className="space-y-4">
                {roles.map(role => (
                  <div key={role.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Key className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{role.displayName}</p>
                          {role.isSystem && (
                            <Badge variant="secondary">System</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{role.name}</p>
                        {role.description && (
                          <p className="text-sm text-muted-foreground mt-1">{role.description}</p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{role._count?.userRoles || 0} users</span>
                          <span>{role._count?.rolePermissions || 0} permissions</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEditPermissions(role)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      {!role.isSystem && (
                        <Button size="sm" variant="ghost" onClick={() => handleDeleteRole(role.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="users">
              <div className="space-y-4">
                {users.map(user => (
                  <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-muted">
                        <UserCog className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                        <div className="flex gap-1 mt-2">
                          {user.userRoles?.map(ur => (
                            <Badge key={ur.role.id} variant="outline">
                              {ur.role.name}
                            </Badge>
                          )) || (
                            <Badge variant="secondary">No roles assigned</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => openAssignRoles(user)}>
                      Assign Roles
                    </Button>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Edit Permissions Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Permissions: {selectedRole?.displayName}</DialogTitle>
            <DialogDescription>Select which permissions this role should have</DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-[400px] border rounded-lg p-4">
            {Object.entries(permissionsByCategory).map(([category, perms]) => (
              <div key={category} className="mb-4">
                <h4 className="font-medium capitalize mb-2">{category}</h4>
                <div className="grid grid-cols-2 gap-2">
                  {perms.map(permission => (
                    <label key={permission.id} className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-muted">
                      <Checkbox
                        checked={selectedPermissions.includes(permission.id)}
                        onCheckedChange={() => togglePermission(permission.id)}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{permission.displayName}</p>
                        <p className="text-xs text-muted-foreground">{permission.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
            <Button onClick={() => selectedRole && handleUpdatePermissions(selectedRole.id)} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Permissions
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Roles Dialog */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Roles</DialogTitle>
            <DialogDescription>Select roles to assign to this user</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {roles.map(role => (
              <label key={role.id} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted">
                <Checkbox
                  checked={selectedRoleIds.includes(role.id)}
                  onCheckedChange={() => toggleRole(role.id)}
                />
                <div className="flex-1">
                  <p className="font-medium">{role.displayName}</p>
                  <p className="text-xs text-muted-foreground">{role.description || role.name}</p>
                </div>
              </label>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>Cancel</Button>
            <Button onClick={handleAssignRoles} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Assign Roles
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
