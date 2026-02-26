'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Calendar,
  Phone,
  Clock,
  Plus,
  Play,
  Pause,
  Trash2,
  Users,
  CalendarDays,
  PhoneCall,
  PhoneOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

interface CallSchedule {
  id: string
  convertId: string
  convert?: {
    id: string
    firstName: string
    lastName: string
    phone?: string
    healthScore: number
  }
  scheduledAt: string
  purpose: string
  scriptId?: string
  script?: { id: string; name: string }
  status: 'scheduled' | 'in_progress' | 'completed' | 'failed' | 'cancelled'
  outcome?: string
  duration?: number
  notes?: string
  retryCount: number
  createdAt: string
}

interface Script {
  id: string
  name: string
  category: string
}

interface Convert {
  id: string
  firstName: string
  lastName: string
  phone?: string
  healthScore: number
  stage: string
}

export function CallScheduling() {
  const [schedules, setSchedules] = useState<CallSchedule[]>([])
  const [scripts, setScripts] = useState<Script[]>([])
  const [converts, setConverts] = useState<Convert[]>([])
  const [loading, setLoading] = useState(true)
  const [showNewSchedule, setShowNewSchedule] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  // New schedule form state
  const [newSchedule, setNewSchedule] = useState({
    convertId: '',
    scheduledAt: '',
    purpose: '',
    scriptId: '',
    notes: '',
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      // Simulated data for demo
      setScripts([
        { id: '1', name: 'Welcome Call - New Convert', category: 'onboarding' },
        { id: '2', name: 'Follow-Up After Missed Service', category: 'retention' },
        { id: '3', name: 'Class Enrollment Invitation', category: 'growth' },
        { id: '4', name: 'Milestone Celebration', category: 'celebration' },
        { id: '5', name: 'Re-engagement Outreach', category: 'retention' },
      ])

      const convertsRes = await fetch('/api/converts')
      const convertsData = await convertsRes.json()
      setConverts(convertsData.converts || [])

      // Simulated schedules
      const today = new Date()
      setSchedules([
        {
          id: '1',
          convertId: '1',
          convert: {
            id: '1',
            firstName: 'John',
            lastName: 'Doe',
            phone: '+234 801 234 5678',
            healthScore: 75
          },
          scheduledAt: new Date(today.getTime() + 2 * 60 * 60 * 1000).toISOString(),
          purpose: 'Welcome Call',
          scriptId: '1',
          script: { id: '1', name: 'Welcome Call - New Convert' },
          status: 'scheduled',
          retryCount: 0,
          createdAt: today.toISOString(),
        },
        {
          id: '2',
          convertId: '2',
          convert: {
            id: '2',
            firstName: 'Sarah',
            lastName: 'Johnson',
            phone: '+234 802 345 6789',
            healthScore: 45
          },
          scheduledAt: new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString(),
          purpose: 'Missed Service Follow-Up',
          scriptId: '2',
          script: { id: '2', name: 'Follow-Up After Missed Service' },
          status: 'scheduled',
          retryCount: 0,
          createdAt: today.toISOString(),
        },
        {
          id: '3',
          convertId: '3',
          convert: {
            id: '3',
            firstName: 'Emmanuel',
            lastName: 'Okafor',
            phone: '+234 803 456 7890',
            healthScore: 82
          },
          scheduledAt: new Date(today.getTime() - 2 * 60 * 60 * 1000).toISOString(),
          purpose: 'Baptism Preparation',
          scriptId: '4',
          script: { id: '4', name: 'Milestone Celebration' },
          status: 'completed',
          outcome: 'answered',
          duration: 245,
          notes: 'Confirmed for Sunday baptism',
          retryCount: 0,
          createdAt: today.toISOString(),
        },
      ])
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSchedule = async () => {
    try {
      // Simulated API call
      const convert = converts.find(c => c.id === newSchedule.convertId)
      const script = scripts.find(s => s.id === newSchedule.scriptId)
      
      const schedule: CallSchedule = {
        id: Date.now().toString(),
        convertId: newSchedule.convertId,
        convert: convert ? {
          id: convert.id,
          firstName: convert.firstName,
          lastName: convert.lastName,
          phone: convert.phone,
          healthScore: convert.healthScore,
        } : undefined,
        scheduledAt: newSchedule.scheduledAt,
        purpose: newSchedule.purpose,
        scriptId: newSchedule.scriptId,
        script: script,
        status: 'scheduled',
        retryCount: 0,
        notes: newSchedule.notes,
        createdAt: new Date().toISOString(),
      }
      
      setSchedules([...schedules, schedule])
      setShowNewSchedule(false)
      setNewSchedule({
        convertId: '',
        scheduledAt: '',
        purpose: '',
        scriptId: '',
        notes: '',
      })
    } catch (error) {
      console.error('Failed to create schedule:', error)
    }
  }

  const handleCancelSchedule = async (id: string) => {
    setSchedules(schedules.map(s => 
      s.id === id ? { ...s, status: 'cancelled' as const } : s
    ))
  }

  const handleInitiateCall = async (id: string) => {
    // Simulate initiating a call
    setSchedules(schedules.map(s => 
      s.id === id ? { ...s, status: 'in_progress' as const } : s
    ))
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ReactNode }> = {
      scheduled: { variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
      in_progress: { variant: 'default', icon: <Loader2 className="h-3 w-3 animate-spin" /> },
      completed: { variant: 'outline', icon: <CheckCircle2 className="h-3 w-3 text-green-500" /> },
      failed: { variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
      cancelled: { variant: 'outline', icon: <PhoneOff className="h-3 w-3" /> },
    }
    const config = variants[status] || variants.scheduled
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        {config.icon}
        {status.replace('_', ' ')}
      </Badge>
    )
  }

  const getHealthBadge = (score: number) => {
    if (score >= 70) return <Badge className="bg-green-500">{score}</Badge>
    if (score >= 50) return <Badge className="bg-yellow-500">{score}</Badge>
    return <Badge className="bg-red-500">{score}</Badge>
  }

  const filteredSchedules = filterStatus === 'all' 
    ? schedules 
    : schedules.filter(s => s.status === filterStatus)

  const upcomingCalls = schedules.filter(s => 
    s.status === 'scheduled' && new Date(s.scheduledAt) > new Date()
  ).length

  const completedToday = schedules.filter(s => 
    s.status === 'completed' && 
    new Date(s.scheduledAt).toDateString() === new Date().toDateString()
  ).length

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Voice AI Call Scheduling</h2>
          <p className="text-muted-foreground">Schedule and manage automated pastoral calls</p>
        </div>
        <Dialog open={showNewSchedule} onOpenChange={setShowNewSchedule}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Schedule Call
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Schedule New Call</DialogTitle>
              <DialogDescription>
                Schedule an AI-powered pastoral call
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Convert</Label>
                <Select value={newSchedule.convertId} onValueChange={(v) => setNewSchedule({ ...newSchedule, convertId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select convert" />
                  </SelectTrigger>
                  <SelectContent>
                    {converts.map(c => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.firstName} {c.lastName} ({c.phone || 'No phone'})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Scheduled Date & Time</Label>
                <Input 
                  type="datetime-local" 
                  value={newSchedule.scheduledAt}
                  onChange={(e) => setNewSchedule({ ...newSchedule, scheduledAt: e.target.value })}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Purpose</Label>
                <Input 
                  value={newSchedule.purpose}
                  onChange={(e) => setNewSchedule({ ...newSchedule, purpose: e.target.value })}
                  placeholder="e.g., Welcome Call, Follow-Up"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Script Template</Label>
                <Select value={newSchedule.scriptId} onValueChange={(v) => setNewSchedule({ ...newSchedule, scriptId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select script" />
                  </SelectTrigger>
                  <SelectContent>
                    {scripts.map(s => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea 
                  value={newSchedule.notes}
                  onChange={(e) => setNewSchedule({ ...newSchedule, notes: e.target.value })}
                  placeholder="Additional context for the call..."
                />
              </div>
              
              <Button className="w-full" onClick={handleCreateSchedule}>
                <Phone className="h-4 w-4 mr-2" />
                Schedule Call
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Calls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingCalls}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedToday}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Success Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Duration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3:45</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and View Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Calls</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <Users className="h-4 w-4 mr-2" />
            List
          </Button>
          <Button 
            variant={viewMode === 'calendar' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('calendar')}
          >
            <CalendarDays className="h-4 w-4 mr-2" />
            Calendar
          </Button>
        </div>
      </div>

      {/* Call Schedule Table */}
      <Card>
        <CardHeader>
          <CardTitle>Scheduled Calls</CardTitle>
          <CardDescription>Manage your AI-powered pastoral calls</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Convert</TableHead>
                <TableHead>Scheduled Time</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Script</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSchedules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No calls scheduled. Click "Schedule Call" to get started.
                  </TableCell>
                </TableRow>
              ) : (
                filteredSchedules.map((schedule) => (
                  <TableRow key={schedule.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{schedule.convert?.firstName} {schedule.convert?.lastName}</p>
                        <p className="text-xs text-muted-foreground">{schedule.convert?.phone}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {new Date(schedule.scheduledAt).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(schedule.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{schedule.purpose}</TableCell>
                    <TableCell>
                      <span className="text-sm">{schedule.script?.name || '-'}</span>
                    </TableCell>
                    <TableCell>
                      {schedule.convert && getHealthBadge(schedule.convert.healthScore)}
                    </TableCell>
                    <TableCell>{getStatusBadge(schedule.status)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {schedule.status === 'scheduled' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleInitiateCall(schedule.id)}
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleCancelSchedule(schedule.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        {schedule.status === 'in_progress' && (
                          <Button size="sm" variant="ghost">
                            <PhoneOff className="h-4 w-4" />
                          </Button>
                        )}
                        {schedule.status === 'completed' && schedule.duration && (
                          <span className="text-xs text-muted-foreground">
                            {Math.floor(schedule.duration / 60)}:{(schedule.duration % 60).toString().padStart(2, '0')}
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Batch Scheduling */}
      <Card>
        <CardHeader>
          <CardTitle>Batch Call Scheduling</CardTitle>
          <CardDescription>Schedule calls for multiple converts at once</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Button variant="outline">
              <Users className="h-4 w-4 mr-2" />
              Schedule for At-Risk Converts
            </Button>
            <Button variant="outline">
              <Users className="h-4 w-4 mr-2" />
              Schedule for New Converts
            </Button>
            <Button variant="outline">
              <Users className="h-4 w-4 mr-2" />
              Schedule for Missed Service
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
