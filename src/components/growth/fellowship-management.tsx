'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useToast } from '@/hooks/use-toast'
import { 
  Home, 
  Plus, 
  Users, 
  MapPin, 
  Clock, 
  Calendar,
  Edit,
  Trash2,
  UserPlus,
  CheckCircle
} from 'lucide-react'

interface Fellowship {
  id: string
  name: string
  location?: string | null
  leaderId?: string | null
  meetingDay?: string | null
  meetingTime?: string | null
  capacity?: number | null
  latitude?: number | null
  longitude?: number | null
  createdAt: string
  members?: FellowshipMember[]
  leader?: {
    id: string
    name: string
  } | null
  _count?: {
    members: number
  }
}

interface FellowshipMember {
  id: string
  convertId: string
  fellowshipId: string
  role: string
  joinedAt: string
  convert?: {
    id: string
    firstName: string
    lastName: string
    phone?: string | null
    email?: string | null
    healthScore: number
  }
}

export function FellowshipManagement() {
  const { toast } = useToast()
  const [fellowships, setFellowships] = useState<Fellowship[]>([])
  const [selectedFellowship, setSelectedFellowship] = useState<Fellowship | null>(null)
  const [members, setMembers] = useState<FellowshipMember[]>([])
  const [converts, setConverts] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showFellowshipDialog, setShowFellowshipDialog] = useState(false)
  const [showMemberDialog, setShowMemberDialog] = useState(false)
  const [editingFellowship, setEditingFellowship] = useState<Fellowship | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    leaderId: '',
    meetingDay: 'Sunday',
    meetingTime: '17:00',
    capacity: 50
  })
  const [memberFormData, setMemberFormData] = useState({
    convertId: '',
    role: 'member'
  })

  useEffect(() => {
    fetchFellowships()
    fetchConverts()
    fetchUsers()
  }, [])

  useEffect(() => {
    if (selectedFellowship) {
      fetchMembers(selectedFellowship.id)
    }
  }, [selectedFellowship])

  const fetchFellowships = async () => {
    try {
      const res = await fetch('/api/fellowships')
      const data = await res.json()
      setFellowships(data.fellowships || [])
    } catch (error) {
      console.error('Failed to fetch fellowships:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchConverts = async () => {
    try {
      const res = await fetch('/api/converts')
      const data = await res.json()
      setConverts(data.converts || [])
    } catch (error) {
      console.error('Failed to fetch converts:', error)
    }
  }

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users')
      const data = await res.json()
      setUsers(data.users || [])
    } catch (error) {
      console.error('Failed to fetch users:', error)
    }
  }

  const fetchMembers = async (fellowshipId: string) => {
    try {
      const res = await fetch(`/api/fellowships/${fellowshipId}/members`)
      if (res.ok) {
        const data = await res.json()
        setMembers(data.members || [])
      }
    } catch (error) {
      console.error('Failed to fetch members:', error)
    }
  }

  const handleCreateFellowship = async () => {
    try {
      const res = await fetch('/api/fellowships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Fellowship created successfully' })
        fetchFellowships()
        setShowFellowshipDialog(false)
        resetForm()
      } else {
        const error = await res.json()
        toast({ title: 'Error', description: error.error || 'Failed to create fellowship', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to create fellowship', variant: 'destructive' })
    }
  }

  const handleUpdateFellowship = async () => {
    if (!editingFellowship) return
    
    try {
      const res = await fetch(`/api/fellowships/${editingFellowship.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Fellowship updated successfully' })
        fetchFellowships()
        setShowFellowshipDialog(false)
        setEditingFellowship(null)
        resetForm()
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update fellowship', variant: 'destructive' })
    }
  }

  const handleDeleteFellowship = async (id: string) => {
    if (!confirm('Are you sure you want to delete this fellowship?')) return
    
    try {
      const res = await fetch(`/api/fellowships/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast({ title: 'Success', description: 'Fellowship deleted successfully' })
        fetchFellowships()
        if (selectedFellowship?.id === id) setSelectedFellowship(null)
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete fellowship', variant: 'destructive' })
    }
  }

  const handleAddMember = async () => {
    if (!selectedFellowship || !memberFormData.convertId) return
    
    try {
      const res = await fetch(`/api/fellowships/${selectedFellowship.id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memberFormData)
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Member added successfully' })
        fetchMembers(selectedFellowship.id)
        setShowMemberDialog(false)
        setMemberFormData({ convertId: '', role: 'member' })
      } else {
        const error = await res.json()
        toast({ title: 'Error', description: error.error || 'Failed to add member', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to add member', variant: 'destructive' })
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedFellowship) return
    
    try {
      const res = await fetch(`/api/fellowships/${selectedFellowship.id}/members/${memberId}`, {
        method: 'DELETE'
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Member removed' })
        fetchMembers(selectedFellowship.id)
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to remove member', variant: 'destructive' })
    }
  }

  const handleRecordAttendance = async (memberId: string, present: boolean) => {
    if (!selectedFellowship) return
    
    try {
      const res = await fetch(`/api/fellowships/${selectedFellowship.id}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId, present, date: new Date().toISOString() })
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Attendance recorded' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to record attendance', variant: 'destructive' })
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      location: '',
      leaderId: '',
      meetingDay: 'Sunday',
      meetingTime: '17:00',
      capacity: 50
    })
  }

  const openEditDialog = (fellowship: Fellowship) => {
    setEditingFellowship(fellowship)
    setFormData({
      name: fellowship.name,
      location: fellowship.location || '',
      leaderId: fellowship.leaderId || '',
      meetingDay: fellowship.meetingDay || 'Sunday',
      meetingTime: fellowship.meetingTime || '17:00',
      capacity: fellowship.capacity || 50
    })
    setShowFellowshipDialog(true)
  }

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      leader: 'bg-purple-500',
      assistant: 'bg-blue-500',
      member: 'bg-gray-500'
    }
    return <Badge className={colors[role] || 'bg-gray-500'}>{role}</Badge>
  }

  const getHealthColor = (score: number) => {
    if (score >= 70) return 'text-green-600'
    if (score >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  const filteredConverts = converts.filter(c => 
    !members.find(m => m.convertId === c.id) &&
    (c.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
     c.lastName.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Home className="h-6 w-6" />
            House Fellowships
          </h2>
          <p className="text-muted-foreground">Manage house fellowship centers and membership</p>
        </div>
        <Dialog open={showFellowshipDialog} onOpenChange={setShowFellowshipDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingFellowship(null); resetForm(); }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Fellowship
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingFellowship ? 'Edit Fellowship' : 'Create New Fellowship'}</DialogTitle>
              <DialogDescription>
                {editingFellowship ? 'Update fellowship details' : 'Set up a new house fellowship center'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Fellowship Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Grace Center Fellowship"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location/Address</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Address or landmark"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="leader">Leader</Label>
                <Select value={formData.leaderId} onValueChange={(v) => setFormData({ ...formData, leaderId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select leader" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="day">Meeting Day</Label>
                  <Select value={formData.meetingDay} onValueChange={(v) => setFormData({ ...formData, meetingDay: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {days.map((day) => (
                        <SelectItem key={day} value={day}>{day}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Meeting Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.meetingTime}
                    onChange={(e) => setFormData({ ...formData, meetingTime: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacity</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 50 })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowFellowshipDialog(false)}>Cancel</Button>
              <Button onClick={editingFellowship ? handleUpdateFellowship : handleCreateFellowship}>
                {editingFellowship ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Fellowship Centers</CardTitle>
            <CardDescription>{fellowships.length} centers established</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {fellowships.map((fellowship) => (
                <div
                  key={fellowship.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedFellowship?.id === fellowship.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                  }`}
                  onClick={() => setSelectedFellowship(fellowship)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{fellowship.name}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {fellowship.location || 'No location set'}
                      </p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {fellowship._count?.members || 0} members
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { e.stopPropagation(); openEditDialog(fellowship); }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { e.stopPropagation(); handleDeleteFellowship(fellowship.id); }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {fellowships.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No fellowships yet. Create your first center!</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          {selectedFellowship ? (
            <>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Home className="h-5 w-5" />
                      {selectedFellowship.name}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4 mt-1">
                      {selectedFellowship.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {selectedFellowship.location}
                        </span>
                      )}
                      {selectedFellowship.meetingDay && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {selectedFellowship.meetingDay}s
                        </span>
                      )}
                      {selectedFellowship.meetingTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {selectedFellowship.meetingTime}
                        </span>
                      )}
                    </CardDescription>
                  </div>
                  <Dialog open={showMemberDialog} onOpenChange={setShowMemberDialog}>
                    <DialogTrigger asChild>
                      <Button>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Add Member
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Member</DialogTitle>
                        <DialogDescription>Add a convert to this fellowship</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <Input
                          placeholder="Search converts..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div className="max-h-48 overflow-y-auto space-y-1">
                          {filteredConverts.map((convert) => (
                            <div
                              key={convert.id}
                              className={`p-2 rounded border cursor-pointer hover:bg-muted/50 ${
                                memberFormData.convertId === convert.id ? 'border-primary bg-primary/5' : ''
                              }`}
                              onClick={() => setMemberFormData({ ...memberFormData, convertId: convert.id })}
                            >
                              <p className="font-medium">{convert.firstName} {convert.lastName}</p>
                              <p className="text-sm text-muted-foreground">{convert.phone || convert.email}</p>
                            </div>
                          ))}
                        </div>
                        <div className="space-y-2">
                          <Label>Role</Label>
                          <Select value={memberFormData.role} onValueChange={(v) => setMemberFormData({ ...memberFormData, role: v })}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="member">Member</SelectItem>
                              <SelectItem value="assistant">Assistant</SelectItem>
                              <SelectItem value="leader">Leader</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowMemberDialog(false)}>Cancel</Button>
                        <Button onClick={handleAddMember} disabled={!memberFormData.convertId}>Add</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="members">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="members">Members ({members.length})</TabsTrigger>
                    <TabsTrigger value="attendance">Attendance</TabsTrigger>
                  </TabsList>

                  <TabsContent value="members" className="space-y-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Member</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Health</TableHead>
                          <TableHead>Joined</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {members.map((member) => (
                          <TableRow key={member.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{member.convert?.firstName} {member.convert?.lastName}</p>
                                <p className="text-sm text-muted-foreground">{member.convert?.phone}</p>
                              </div>
                            </TableCell>
                            <TableCell>{getRoleBadge(member.role)}</TableCell>
                            <TableCell>
                              <span className={`font-medium ${getHealthColor(member.convert?.healthScore || 50)}`}>
                                {member.convert?.healthScore || 50}
                              </span>
                            </TableCell>
                            <TableCell>
                              {new Date(member.joinedAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRemoveMember(member.id)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        {members.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                              No members yet. Add converts to this fellowship.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TabsContent>

                  <TabsContent value="attendance" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Record Today's Attendance</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {members.map((member) => (
                            <div key={member.id} className="flex items-center justify-between p-2 rounded border">
                              <span>{member.convert?.firstName} {member.convert?.lastName}</span>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRecordAttendance(member.id, true)}
                                >
                                  <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                                  Present
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRecordAttendance(member.id, false)}
                                >
                                  Absent
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Home className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">Select a Fellowship</p>
              <p className="text-muted-foreground">Choose a fellowship center to view members and attendance</p>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}
