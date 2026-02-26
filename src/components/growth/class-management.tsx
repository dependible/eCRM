'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { 
  BookOpen, 
  Plus, 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  Edit,
  Trash2,
  UserPlus,
  GraduationCap
} from 'lucide-react'

interface FoundationClass {
  id: string
  name: string
  description?: string | null
  totalSessions: number
  startDate?: string | null
  endDate?: string | null
  isActive: boolean
  sessions?: ClassSession[]
  enrollments?: ClassEnrollment[]
  _count?: {
    enrollments: number
  }
}

interface ClassSession {
  id: string
  classId: string
  sessionNumber: number
  topic?: string | null
  date?: string | null
  notes?: string | null
}

interface ClassEnrollment {
  id: string
  convertId: string
  classId: string
  status: string
  sessionsAttended: number
  progress: number
  enrolledAt: string
  completedAt?: string | null
  convert?: {
    id: string
    firstName: string
    lastName: string
    phone?: string | null
    email?: string | null
  }
}

export function ClassManagement() {
  const { toast } = useToast()
  const [classes, setClasses] = useState<FoundationClass[]>([])
  const [selectedClass, setSelectedClass] = useState<FoundationClass | null>(null)
  const [enrollments, setEnrollments] = useState<ClassEnrollment[]>([])
  const [converts, setConverts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showClassDialog, setShowClassDialog] = useState(false)
  const [showEnrollDialog, setShowEnrollDialog] = useState(false)
  const [editingClass, setEditingClass] = useState<FoundationClass | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    totalSessions: 12,
    startDate: '',
    endDate: ''
  })
  const [enrollFormData, setEnrollFormData] = useState({
    convertId: ''
  })

  useEffect(() => {
    fetchClasses()
    fetchConverts()
  }, [])

  useEffect(() => {
    if (selectedClass) {
      fetchEnrollments(selectedClass.id)
    }
  }, [selectedClass])

  const fetchClasses = async () => {
    try {
      const res = await fetch('/api/classes')
      const data = await res.json()
      setClasses(data.classes || [])
    } catch (error) {
      console.error('Failed to fetch classes:', error)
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

  const fetchEnrollments = async (classId: string) => {
    try {
      const res = await fetch(`/api/classes/${classId}/enrollments`)
      if (res.ok) {
        const data = await res.json()
        setEnrollments(data.enrollments || [])
      }
    } catch (error) {
      console.error('Failed to fetch enrollments:', error)
    }
  }

  const handleCreateClass = async () => {
    try {
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Class created successfully' })
        fetchClasses()
        setShowClassDialog(false)
        resetForm()
      } else {
        const error = await res.json()
        toast({ title: 'Error', description: error.error || 'Failed to create class', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to create class', variant: 'destructive' })
    }
  }

  const handleUpdateClass = async () => {
    if (!editingClass) return
    
    try {
      const res = await fetch(`/api/classes/${editingClass.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Class updated successfully' })
        fetchClasses()
        setShowClassDialog(false)
        setEditingClass(null)
        resetForm()
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update class', variant: 'destructive' })
    }
  }

  const handleDeleteClass = async (id: string) => {
    if (!confirm('Are you sure you want to delete this class?')) return
    
    try {
      const res = await fetch(`/api/classes/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast({ title: 'Success', description: 'Class deleted successfully' })
        fetchClasses()
        if (selectedClass?.id === id) setSelectedClass(null)
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete class', variant: 'destructive' })
    }
  }

  const handleEnrollConvert = async () => {
    if (!selectedClass || !enrollFormData.convertId) return
    
    try {
      const res = await fetch(`/api/classes/${selectedClass.id}/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ convertId: enrollFormData.convertId })
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Convert enrolled successfully' })
        fetchEnrollments(selectedClass.id)
        setShowEnrollDialog(false)
        setEnrollFormData({ convertId: '' })
      } else {
        const error = await res.json()
        toast({ title: 'Error', description: error.error || 'Failed to enroll convert', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to enroll convert', variant: 'destructive' })
    }
  }

  const handleUpdateProgress = async (enrollmentId: string, sessionsAttended: number) => {
    if (!selectedClass) return
    
    try {
      const res = await fetch(`/api/classes/${selectedClass.id}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enrollmentId, sessionsAttended })
      })
      
      if (res.ok) {
        fetchEnrollments(selectedClass.id)
        toast({ title: 'Success', description: 'Progress updated' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update progress', variant: 'destructive' })
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      totalSessions: 12,
      startDate: '',
      endDate: ''
    })
  }

  const openEditDialog = (cls: FoundationClass) => {
    setEditingClass(cls)
    setFormData({
      name: cls.name,
      description: cls.description || '',
      totalSessions: cls.totalSessions,
      startDate: cls.startDate?.split('T')[0] || '',
      endDate: cls.endDate?.split('T')[0] || ''
    })
    setShowClassDialog(true)
  }

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      enrolled: 'bg-blue-500',
      in_progress: 'bg-yellow-500',
      completed: 'bg-green-500',
      dropped: 'bg-red-500'
    }
    return <Badge className={colors[status] || 'bg-gray-500'}>{status.replace('_', ' ')}</Badge>
  }

  const filteredConverts = converts.filter(c => 
    !enrollments.find(e => e.convertId === c.id) &&
    (c.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
     c.lastName.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6" />
            Foundation Classes
          </h2>
          <p className="text-muted-foreground">Manage foundation classes and track convert progress</p>
        </div>
        <Dialog open={showClassDialog} onOpenChange={setShowClassDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingClass(null); resetForm(); }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingClass ? 'Edit Class' : 'Create New Class'}</DialogTitle>
              <DialogDescription>
                {editingClass ? 'Update class details' : 'Set up a new foundation class'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Class Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., New Believers Class 2024"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Class description..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sessions">Total Sessions</Label>
                <Input
                  id="sessions"
                  type="number"
                  value={formData.totalSessions}
                  onChange={(e) => setFormData({ ...formData, totalSessions: parseInt(e.target.value) || 12 })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowClassDialog(false)}>Cancel</Button>
              <Button onClick={editingClass ? handleUpdateClass : handleCreateClass}>
                {editingClass ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Available Classes</CardTitle>
            <CardDescription>{classes.length} classes configured</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {classes.map((cls) => (
                <div
                  key={cls.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedClass?.id === cls.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                  }`}
                  onClick={() => setSelectedClass(cls)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{cls.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {cls.totalSessions} sessions • {cls._count?.enrollments || 0} enrolled
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { e.stopPropagation(); openEditDialog(cls); }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => { e.stopPropagation(); handleDeleteClass(cls.id); }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {classes.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No classes yet. Create your first class!</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          {selectedClass ? (
            <>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{selectedClass.name}</CardTitle>
                    <CardDescription>{selectedClass.description || 'No description'}</CardDescription>
                  </div>
                  <Dialog open={showEnrollDialog} onOpenChange={setShowEnrollDialog}>
                    <DialogTrigger asChild>
                      <Button>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Enroll Convert
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Enroll Convert</DialogTitle>
                        <DialogDescription>Select a convert to enroll in this class</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <Input
                          placeholder="Search converts..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div className="max-h-60 overflow-y-auto space-y-1">
                          {filteredConverts.map((convert) => (
                            <div
                              key={convert.id}
                              className={`p-2 rounded border cursor-pointer hover:bg-muted/50 ${
                                enrollFormData.convertId === convert.id ? 'border-primary bg-primary/5' : ''
                              }`}
                              onClick={() => setEnrollFormData({ convertId: convert.id })}
                            >
                              <p className="font-medium">{convert.firstName} {convert.lastName}</p>
                              <p className="text-sm text-muted-foreground">{convert.phone || convert.email}</p>
                            </div>
                          ))}
                          {filteredConverts.length === 0 && (
                            <p className="text-center text-muted-foreground py-4">No converts available</p>
                          )}
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowEnrollDialog(false)}>Cancel</Button>
                        <Button onClick={handleEnrollConvert} disabled={!enrollFormData.convertId}>Enroll</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="enrollments">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="enrollments">Enrollments ({enrollments.length})</TabsTrigger>
                    <TabsTrigger value="sessions">Sessions</TabsTrigger>
                    <TabsTrigger value="stats">Statistics</TabsTrigger>
                  </TabsList>

                  <TabsContent value="enrollments" className="space-y-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Convert</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Progress</TableHead>
                          <TableHead>Sessions</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {enrollments.map((enrollment) => (
                          <TableRow key={enrollment.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{enrollment.convert?.firstName} {enrollment.convert?.lastName}</p>
                                <p className="text-sm text-muted-foreground">{enrollment.convert?.phone}</p>
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(enrollment.status)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Progress value={enrollment.progress} className="w-20" />
                                <span className="text-sm">{enrollment.progress}%</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {enrollment.sessionsAttended} / {selectedClass.totalSessions}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUpdateProgress(enrollment.id, enrollment.sessionsAttended + 1)}
                                  disabled={enrollment.sessionsAttended >= selectedClass.totalSessions}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUpdateProgress(enrollment.id, Math.max(0, enrollment.sessionsAttended - 1))}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                        {enrollments.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                              No enrollments yet. Enroll converts to get started.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TabsContent>

                  <TabsContent value="sessions" className="space-y-4">
                    <div className="grid gap-2">
                      {Array.from({ length: selectedClass.totalSessions }, (_, i) => (
                        <div key={i} className="p-3 rounded border flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              {i + 1}
                            </div>
                            <div>
                              <p className="font-medium">Session {i + 1}</p>
                              <p className="text-sm text-muted-foreground">Topic not set</p>
                            </div>
                          </div>
                          <Badge variant="outline">Pending</Badge>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="stats" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium text-muted-foreground">Total Enrolled</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-2xl font-bold">{enrollments.length}</p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-2xl font-bold text-green-600">
                            {enrollments.filter(e => e.status === 'completed').length}
                          </p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-medium text-muted-foreground">Avg Progress</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-2xl font-bold">
                            {enrollments.length > 0 
                              ? Math.round(enrollments.reduce((acc, e) => acc + e.progress, 0) / enrollments.length)
                              : 0}%
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex flex-col items-center justify-center py-12">
              <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">Select a class</p>
              <p className="text-muted-foreground">Choose a class from the list to view details and manage enrollments</p>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  )
}
