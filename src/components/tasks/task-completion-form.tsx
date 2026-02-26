'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { 
  CheckCircle, 
  Clock, 
  User, 
  Phone,
  Calendar,
  MessageSquare,
  Home,
  FileText,
  XCircle
} from 'lucide-react'

interface Task {
  id: string
  title: string
  description?: string | null
  status: string
  priority: string
  dueDate?: string | null
  completedAt?: string | null
  notes?: string | null
  convert?: {
    id: string
    firstName: string
    lastName: string
    phone?: string | null
    email?: string | null
    healthScore: number
  } | null
  taskType?: {
    id: string
    name: string
    color: string
  } | null
}

interface TaskCompletionFormProps {
  task: Task | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onComplete: () => void
}

export function TaskCompletionForm({ task, open, onOpenChange, onComplete }: TaskCompletionFormProps) {
  const { toast } = useToast()
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    status: 'completed',
    outcome: '',
    notes: '',
    duration: 15,
    followUpDate: '',
    createInteraction: true,
    interactionChannel: 'call',
    interactionContent: ''
  })

  useEffect(() => {
    if (task) {
      setFormData({
        status: 'completed',
        outcome: '',
        notes: task.notes || '',
        duration: 15,
        followUpDate: '',
        createInteraction: true,
        interactionChannel: 'call',
        interactionContent: ''
      })
    }
  }, [task])

  const handleSubmit = async () => {
    if (!task) return

    setSubmitting(true)
    try {
      const res = await fetch(`/api/tasks/${task.id}/complete`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: formData.status,
          notes: formData.notes,
          completedAt: new Date().toISOString(),
          outcome: formData.outcome,
          duration: formData.duration,
          followUpDate: formData.followUpDate || null,
          createInteraction: formData.createInteraction,
          interactionChannel: formData.interactionChannel,
          interactionContent: formData.interactionContent
        })
      })

      if (res.ok) {
        toast({ title: 'Success', description: 'Task completed successfully' })
        onComplete()
        onOpenChange(false)
      } else {
        const error = await res.json()
        toast({ title: 'Error', description: error.error || 'Failed to complete task', variant: 'destructive' })
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to complete task', variant: 'destructive' })
    } finally {
      setSubmitting(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'bg-gray-500',
      medium: 'bg-blue-500',
      high: 'bg-orange-500',
      urgent: 'bg-red-500'
    }
    return colors[priority] || 'bg-gray-500'
  }

  if (!task) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Complete Task
          </DialogTitle>
          <DialogDescription>
            Mark this task as complete and log the outcome
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Task Info */}
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-lg">{task.title}</h3>
                  {task.description && (
                    <p className="text-muted-foreground mt-1">{task.description}</p>
                  )}
                </div>
                <Badge className={getPriorityColor(task.priority)}>
                  {task.priority}
                </Badge>
              </div>

              {task.convert && (
                <div className="mt-4 p-3 rounded-lg bg-muted flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{task.convert.firstName} {task.convert.lastName}</p>
                    <p className="text-sm text-muted-foreground">
                      Health Score: {task.convert.healthScore}
                    </p>
                  </div>
                  {task.convert.phone && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={`tel:${task.convert.phone}`}>
                        <Phone className="h-4 w-4 mr-1" />
                        Call
                      </a>
                    </Button>
                  )}
                </div>
              )}

              {task.dueDate && (
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Due: {new Date(task.dueDate).toLocaleDateString()}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Outcome Selection */}
          <div className="space-y-2">
            <Label>Outcome</Label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'completed', label: 'Completed', icon: CheckCircle, color: 'text-green-500' },
                { value: 'partial', label: 'Partial', icon: Clock, color: 'text-yellow-500' },
                { value: 'no_answer', label: 'No Answer', icon: Phone, color: 'text-orange-500' },
                { value: 'rescheduled', label: 'Rescheduled', icon: Calendar, color: 'text-blue-500' },
                { value: 'escalated', label: 'Escalated', icon: User, color: 'text-purple-500' },
                { value: 'cancelled', label: 'Cancelled', icon: XCircle, color: 'text-red-500' }
              ].map((outcome) => (
                <Button
                  key={outcome.value}
                  variant={formData.outcome === outcome.value ? 'default' : 'outline'}
                  className="justify-start"
                  onClick={() => setFormData({ ...formData, outcome: outcome.value })}
                >
                  <outcome.icon className={`h-4 w-4 mr-2 ${outcome.color}`} />
                  {outcome.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add notes about this task completion..."
              rows={3}
            />
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Input
              id="duration"
              type="number"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
              className="w-32"
            />
          </div>

          {/* Log Interaction */}
          <div className="space-y-4 p-4 rounded-lg border">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.createInteraction}
                onChange={(e) => setFormData({ ...formData, createInteraction: e.target.checked })}
              />
              <span className="font-medium">Log an interaction with this completion</span>
            </label>

            {formData.createInteraction && (
              <>
                <div className="space-y-2">
                  <Label>Channel</Label>
                  <Select 
                    value={formData.interactionChannel} 
                    onValueChange={(v) => setFormData({ ...formData, interactionChannel: v })}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="call">Phone Call</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="visit">Visit</SelectItem>
                      <SelectItem value="in_person">In Person</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Interaction Summary</Label>
                  <Textarea
                    value={formData.interactionContent}
                    onChange={(e) => setFormData({ ...formData, interactionContent: e.target.value })}
                    placeholder="Summary of the conversation..."
                    rows={2}
                  />
                </div>
              </>
            )}
          </div>

          {/* Follow-up */}
          <div className="space-y-2">
            <Label htmlFor="followUp">Schedule Follow-up (optional)</Label>
            <Input
              id="followUp"
              type="datetime-local"
              value={formData.followUpDate}
              onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={submitting || !formData.outcome}>
            {submitting ? 'Saving...' : 'Complete Task'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
