'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  MapPin, 
  Calendar,
  User,
  Edit,
  Trash2,
  Clock,
  Activity,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'
import { HealthScoreGauge } from '@/components/health/health-score'
import { STAGE_LABELS, STAGE_COLORS, getHealthCategory, HEALTH_COLORS } from '@/types'
import { format, formatDistanceToNow } from 'date-fns'
import type { ConvertStage } from '@prisma/client'

interface Convert {
  id: string
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  gender?: string | null
  dateOfBirth?: string | null
  address?: string | null
  city?: string | null
  stage: ConvertStage
  healthScore: number
  notes?: string | null
  createdAt: string
  source?: { id: string; name: string; color: string } | null
  assignedWorker?: { id: string; name: string; email: string; avatar?: string | null } | null
  tags?: { id: string; name: string; color: string }[]
  healthFactors?: {
    attendance: number
    communication: number
    classProgress: number
    fellowship: number
    milestones: number
    followUp: number
  } | null
  interactions?: {
    id: string
    channel: string
    direction: string
    content?: string | null
    createdAt: string
    user: { id: string; name: string }
  }[]
  tasks?: {
    id: string
    title: string
    status: string
    priority: string
    dueDate?: string | null
    taskType?: { id: string; name: string; color: string } | null
  }[]
  alerts?: {
    id: string
    title: string
    severity: string
    status: string
    createdAt: string
  }[]
}

interface ConvertDetailProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  convertId: string | null
  onEdit: (convert: Convert) => void
  onUpdated: () => void
}

export function ConvertDetail({ open, onOpenChange, convertId, onEdit, onUpdated }: ConvertDetailProps) {
  const [convert, setConvert] = useState<Convert | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (convertId && open) {
      fetchConvert()
    }
  }, [convertId, open])

  const fetchConvert = async () => {
    if (!convertId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/converts/${convertId}`)
      const data = await res.json()
      setConvert(data.convert)
    } catch (error) {
      toast.error('Failed to load convert details')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!convert || !confirm('Are you sure you want to delete this convert?')) return
    
    try {
      const res = await fetch(`/api/converts/${convert.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast.success('Convert deleted successfully')
      onOpenChange(false)
      onUpdated()
    } catch (error) {
      toast.error('Failed to delete convert')
    }
  }

  const healthCategory = convert ? getHealthCategory(convert.healthScore) : null
  const healthColor = healthCategory ? HEALTH_COLORS[healthCategory] : null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl overflow-hidden flex flex-col">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle>Convert Profile</SheetTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => convert && onEdit(convert)}>
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <SheetDescription>
            View and manage convert information
          </SheetDescription>
        </SheetHeader>

        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : convert ? (
          <ScrollArea className="flex-1 -mx-6 px-6">
            <div className="space-y-6 py-4">
              {/* Profile Header */}
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="text-xl bg-primary/10 text-primary">
                    {convert.firstName.charAt(0)}{convert.lastName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold">{convert.firstName} {convert.lastName}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`${STAGE_COLORS[convert.stage]} text-white`}>
                      {STAGE_LABELS[convert.stage]}
                    </Badge>
                    {convert.source && (
                      <Badge variant="outline" style={{ borderColor: convert.source.color }}>
                        {convert.source.name}
                      </Badge>
                    )}
                  </div>
                  {convert.tags && convert.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {convert.tags.map(tag => (
                        <Badge key={tag.id} variant="secondary" className="text-xs">
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Health Score */}
              <div className="flex items-center gap-6 p-4 rounded-lg border">
                <HealthScoreGauge score={convert.healthScore} size="lg" />
                {convert.healthFactors && (
                  <div className="flex-1 grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Attendance</span>
                      <p className="font-medium">{convert.healthFactors.attendance}%</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Communication</span>
                      <p className="font-medium">{convert.healthFactors.communication}%</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Class Progress</span>
                      <p className="font-medium">{convert.healthFactors.classProgress}%</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Fellowship</span>
                      <p className="font-medium">{convert.healthFactors.fellowship}%</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Milestones</span>
                      <p className="font-medium">{convert.healthFactors.milestones}%</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Follow-Up</span>
                      <p className="font-medium">{convert.healthFactors.followUp}%</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2">
                {convert.phone && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={`tel:${convert.phone}`}>
                      <Phone className="h-4 w-4 mr-1" />
                      Call
                    </a>
                  </Button>
                )}
                {convert.phone && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={`https://wa.me/${convert.phone.replace(/\D/g, '')}`} target="_blank">
                      <MessageSquare className="h-4 w-4 mr-1" />
                      WhatsApp
                    </a>
                  </Button>
                )}
                {convert.email && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={`mailto:${convert.email}`}>
                      <Mail className="h-4 w-4 mr-1" />
                      Email
                    </a>
                  </Button>
                )}
              </div>

              {/* Contact Info */}
              <div className="space-y-2">
                <h3 className="font-medium">Contact Information</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {convert.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      {convert.email}
                    </div>
                  )}
                  {convert.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {convert.phone}
                    </div>
                  )}
                  {(convert.city || convert.address) && (
                    <div className="flex items-center gap-2 col-span-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {[convert.address, convert.city].filter(Boolean).join(', ')}
                    </div>
                  )}
                  {convert.assignedWorker && (
                    <div className="flex items-center gap-2 col-span-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      Assigned to: {convert.assignedWorker.name}
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              {/* Tabs */}
              <Tabs defaultValue="timeline">
                <TabsList className="w-full">
                  <TabsTrigger value="timeline" className="flex-1">Timeline</TabsTrigger>
                  <TabsTrigger value="tasks" className="flex-1">Tasks</TabsTrigger>
                  <TabsTrigger value="alerts" className="flex-1">Alerts</TabsTrigger>
                  <TabsTrigger value="notes" className="flex-1">Notes</TabsTrigger>
                </TabsList>

                <TabsContent value="timeline" className="mt-4">
                  {convert.interactions && convert.interactions.length > 0 ? (
                    <div className="space-y-3">
                      {convert.interactions.map(interaction => (
                        <div key={interaction.id} className="flex items-start gap-3 p-3 rounded-lg border">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                            {interaction.channel === 'call' && <Phone className="h-4 w-4" />}
                            {interaction.channel === 'sms' && <MessageSquare className="h-4 w-4" />}
                            {interaction.channel === 'whatsapp' && <MessageSquare className="h-4 w-4" />}
                            {interaction.channel === 'email' && <Mail className="h-4 w-4" />}
                            {interaction.channel === 'visit' && <MapPin className="h-4 w-4" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium capitalize">{interaction.channel}</p>
                              <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(interaction.createdAt), { addSuffix: true })}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">by {interaction.user.name}</p>
                            {interaction.content && (
                              <p className="text-sm mt-1">{interaction.content}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No interactions recorded</p>
                  )}
                </TabsContent>

                <TabsContent value="tasks" className="mt-4">
                  {convert.tasks && convert.tasks.length > 0 ? (
                    <div className="space-y-2">
                      {convert.tasks.map(task => (
                        <div key={task.id} className="flex items-center justify-between p-3 rounded-lg border">
                          <div className="flex items-center gap-3">
                            {task.status === 'completed' ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <Clock className="h-4 w-4 text-orange-500" />
                            )}
                            <div>
                              <p className="text-sm font-medium">{task.title}</p>
                              {task.dueDate && (
                                <p className="text-xs text-muted-foreground">
                                  Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}
                                </p>
                              )}
                            </div>
                          </div>
                          <Badge variant={task.status === 'completed' ? 'default' : 'secondary'}>
                            {task.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No tasks assigned</p>
                  )}
                </TabsContent>

                <TabsContent value="alerts" className="mt-4">
                  {convert.alerts && convert.alerts.length > 0 ? (
                    <div className="space-y-2">
                      {convert.alerts.map(alert => (
                        <div key={alert.id} className="flex items-center gap-3 p-3 rounded-lg border">
                          <AlertTriangle className={`h-4 w-4 ${
                            alert.severity === 'critical' ? 'text-red-500' :
                            alert.severity === 'high' ? 'text-orange-500' :
                            alert.severity === 'medium' ? 'text-yellow-500' : 'text-blue-500'
                          }`} />
                          <div className="flex-1">
                            <p className="text-sm font-medium">{alert.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                            </p>
                          </div>
                          <Badge variant="outline">{alert.status}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No alerts</p>
                  )}
                </TabsContent>

                <TabsContent value="notes" className="mt-4">
                  {convert.notes ? (
                    <div className="p-4 rounded-lg border bg-muted/50">
                      <p className="text-sm whitespace-pre-wrap">{convert.notes}</p>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No notes</p>
                  )}
                </TabsContent>
              </Tabs>

              {/* Meta */}
              <div className="text-xs text-muted-foreground">
                <p>Added: {format(new Date(convert.createdAt), 'MMMM d, yyyy')}</p>
              </div>
            </div>
          </ScrollArea>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
