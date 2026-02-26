'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import { 
  Book, CheckCircle, Clock, Play, Pause, SkipForward, 
  Loader2, Phone, MessageSquare, Mail, MapPin, FileText,
  ChevronRight, AlertCircle, Users
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface PlaybookStep {
  id: string
  order: number
  title: string
  description: string
  instructions: string
  actionType?: string
  estimatedTime?: number
  isRequired: boolean
}

interface StepExecution {
  id: string
  stepId: string
  step: PlaybookStep
  status: 'pending' | 'completed' | 'skipped'
  notes?: string
  completedAt?: string
}

interface PlaybookExecution {
  id: string
  playbookId: string
  playbook: {
    id: string
    name: string
    category: string
    steps: PlaybookStep[]
  }
  convertId: string
  convert: {
    id: string
    firstName: string
    lastName: string
    phone?: string | null
    email?: string | null
    whatsapp?: string | null
  }
  status: 'in_progress' | 'completed' | 'cancelled'
  currentStep: number
  startedAt: string
  completedAt?: string
  notes?: string
  stepExecutions: StepExecution[]
}

interface Playbook {
  id: string
  name: string
  category: string
  steps: PlaybookStep[]
}

interface Convert {
  id: string
  firstName: string
  lastName: string
  phone?: string | null
  email?: string | null
  whatsapp?: string | null
  stage: string
}

interface PlaybookExecutionViewerProps {
  clientId: string
  userId: string
}

const ACTION_ICONS: Record<string, any> = {
  send_sms: MessageSquare,
  send_whatsapp: MessageSquare,
  send_email: Mail,
  make_call: Phone,
  schedule_visit: MapPin,
  create_task: FileText,
  add_note: FileText,
  none: Book,
}

export function PlaybookExecutionViewer({ clientId, userId }: PlaybookExecutionViewerProps) {
  const [executions, setExecutions] = useState<PlaybookExecution[]>([])
  const [playbooks, setPlaybooks] = useState<Playbook[]>([])
  const [converts, setConverts] = useState<Convert[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedExecution, setSelectedExecution] = useState<PlaybookExecution | null>(null)
  const [showStartDialog, setShowStartDialog] = useState(false)
  const [selectedPlaybookId, setSelectedPlaybookId] = useState<string>('')
  const [selectedConvertId, setSelectedConvertId] = useState<string>('')
  const [starting, setStarting] = useState(false)

  const { toast } = useToast()

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [execRes, playbooksRes, convertsRes] = await Promise.all([
        fetch(`/api/playbooks/executions?clientId=${clientId}&userId=${userId}`),
        fetch(`/api/playbooks?clientId=${clientId}`),
        fetch(`/api/converts?clientId=${clientId}`)
      ])

      const [execData, playbooksData, convertsData] = await Promise.all([
        execRes.json(),
        playbooksRes.json(),
        convertsRes.json()
      ])

      setExecutions(execData.executions || [])
      setPlaybooks(playbooksData.playbooks || [])
      setConverts(convertsData.converts || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
      toast({ title: 'Error', description: 'Failed to load data', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [clientId, userId, toast])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const startExecution = async () => {
    if (!selectedPlaybookId || !selectedConvertId) {
      toast({ title: 'Error', description: 'Select a playbook and convert', variant: 'destructive' })
      return
    }

    try {
      setStarting(true)
      const res = await fetch('/api/playbooks/executions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          playbookId: selectedPlaybookId,
          convertId: selectedConvertId,
          userId
        })
      })

      const data = await res.json()

      if (res.ok) {
        toast({ title: 'Success', description: 'Playbook started' })
        setShowStartDialog(false)
        setSelectedPlaybookId('')
        setSelectedConvertId('')
        fetchData()
      } else {
        throw new Error(data.error || 'Failed to start')
      }
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' })
    } finally {
      setStarting(false)
    }
  }

  const completeStep = async (executionId: string, stepExecutionId: string, notes?: string) => {
    try {
      const res = await fetch(`/api/playbooks/executions/${executionId}/steps/${stepExecutionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed', notes })
      })

      if (res.ok) {
        fetchData()
        if (selectedExecution?.id === executionId) {
          setSelectedExecution(null)
        }
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to complete step', variant: 'destructive' })
    }
  }

  const skipStep = async (executionId: string, stepExecutionId: string, notes?: string) => {
    try {
      const res = await fetch(`/api/playbooks/executions/${executionId}/steps/${stepExecutionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'skipped', notes })
      })

      if (res.ok) {
        fetchData()
        if (selectedExecution?.id === executionId) {
          setSelectedExecution(null)
        }
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to skip step', variant: 'destructive' })
    }
  }

  const getProgress = (execution: PlaybookExecution) => {
    const completed = execution.stepExecutions.filter(se => se.status === 'completed').length
    return Math.round((completed / execution.stepExecutions.length) * 100)
  }

  const activeExecutions = executions.filter(e => e.status === 'in_progress')
  const completedExecutions = executions.filter(e => e.status === 'completed')

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">My Playbook Tasks</h3>
          <p className="text-sm text-muted-foreground">Follow step-by-step guides for convert follow-up</p>
        </div>
        <Dialog open={showStartDialog} onOpenChange={setShowStartDialog}>
          <Button onClick={() => setShowStartDialog(true)}>
            <Play className="h-4 w-4 mr-2" />
            Start Playbook
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Start a Playbook</DialogTitle>
              <DialogDescription>Select a playbook and convert to begin</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Playbook</label>
                <Select value={selectedPlaybookId} onValueChange={setSelectedPlaybookId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select playbook" />
                  </SelectTrigger>
                  <SelectContent>
                    {playbooks.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Convert</label>
                <Select value={selectedConvertId} onValueChange={setSelectedConvertId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select convert" />
                  </SelectTrigger>
                  <SelectContent>
                    {converts.map(c => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.firstName} {c.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowStartDialog(false)}>Cancel</Button>
              <Button onClick={startExecution} disabled={starting}>
                {starting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Start
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {activeExecutions.length === 0 && completedExecutions.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Book className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No Active Playbooks</h3>
            <p className="text-muted-foreground mb-4">
              Start a playbook to follow step-by-step guides for convert follow-up
            </p>
            <Button onClick={() => setShowStartDialog(true)}>
              <Play className="h-4 w-4 mr-2" />
              Start Your First Playbook
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {activeExecutions.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-medium flex items-center gap-2">
                <Play className="h-4 w-4 text-green-500" />
                In Progress ({activeExecutions.length})
              </h4>
              <div className="grid gap-4 md:grid-cols-2">
                {activeExecutions.map(execution => (
                  <Card key={execution.id} className="border-l-4 border-l-primary">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">{execution.playbook.name}</CardTitle>
                          <CardDescription>
                            {execution.convert.firstName} {execution.convert.lastName}
                          </CardDescription>
                        </div>
                        <Badge variant="secondary">
                          {getProgress(execution)}%
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Progress value={getProgress(execution)} className="h-2" />
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          {execution.stepExecutions.filter(se => se.status === 'completed').length}/{execution.stepExecutions.length}
                        </span>
                        {execution.convert.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-4 w-4" />
                            {execution.convert.phone}
                          </span>
                        )}
                      </div>

                      <Button className="w-full" onClick={() => setSelectedExecution(execution)}>
                        Continue
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {completedExecutions.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-medium flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                Completed ({completedExecutions.length})
              </h4>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {completedExecutions.slice(0, 6).map(execution => (
                  <Card key={execution.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{execution.playbook.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {execution.convert.firstName} {execution.convert.lastName}
                          </p>
                        </div>
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Execution Detail Dialog */}
      <Dialog open={!!selectedExecution} onOpenChange={(open) => { if (!open) setSelectedExecution(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          {selectedExecution && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Book className="h-5 w-5" />
                  {selectedExecution.playbook.name}
                </DialogTitle>
                <DialogDescription>
                  Convert: {selectedExecution.convert.firstName} {selectedExecution.convert.lastName}
                </DialogDescription>
              </DialogHeader>
              
              <div className="flex items-center gap-4 py-2 border-y">
                <div className="flex-1">
                  <Progress value={getProgress(selectedExecution)} className="h-2" />
                </div>
                <Badge>{getProgress(selectedExecution)}% Complete</Badge>
              </div>

              <ScrollArea className="flex-1">
                <div className="space-y-4 pr-4 py-2">
                  {selectedExecution.stepExecutions.map((se, index) => {
                    const Icon = ACTION_ICONS[se.step.actionType || 'none']
                    const isCompleted = se.status === 'completed'
                    const isSkipped = se.status === 'skipped'
                    const isCurrent = index === selectedExecution.currentStep && !isCompleted && !isSkipped
                    const isPending = !isCompleted && !isSkipped && !isCurrent

                    return (
                      <StepCard 
                        key={se.id}
                        stepExecution={se}
                        isCurrent={isCurrent}
                        isCompleted={isCompleted}
                        isSkipped={isSkipped}
                        isPending={isPending}
                        onComplete={(notes) => completeStep(selectedExecution.id, se.id, notes)}
                        onSkip={(notes) => skipStep(selectedExecution.id, se.id, notes)}
                        convert={selectedExecution.convert}
                      />
                    )
                  })}
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Step Card Component
function StepCard({ 
  stepExecution, 
  isCurrent, 
  isCompleted, 
  isSkipped, 
  isPending,
  onComplete,
  onSkip,
  convert
}: { 
  stepExecution: StepExecution
  isCurrent: boolean
  isCompleted: boolean
  isSkipped: boolean
  isPending: boolean
  onComplete: (notes?: string) => void
  onSkip: (notes?: string) => void
  convert: { firstName: string; lastName: string; phone?: string | null; whatsapp?: string | null; email?: string | null }
}) {
  const [notes, setNotes] = useState(stepExecution.notes || '')
  const step = stepExecution.step

  return (
    <Card className={`
      ${isCompleted ? 'border-green-200 bg-green-50/50' : ''}
      ${isSkipped ? 'border-gray-200 bg-gray-50/50 opacity-60' : ''}
      ${isCurrent ? 'border-primary ring-2 ring-primary/20' : ''}
    `}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className={`
            flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center
            ${isCompleted ? 'bg-green-100 text-green-600' : ''}
            ${isSkipped ? 'bg-gray-100 text-gray-400' : ''}
            ${isCurrent ? 'bg-primary/10 text-primary' : ''}
            ${isPending ? 'bg-muted text-muted-foreground' : ''}
          `}>
            {isCompleted ? <CheckCircle className="h-5 w-5" /> : 
             isSkipped ? <SkipForward className="h-5 w-5" /> :
             <span className="font-medium">{step.order}</span>}
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <h4 className={`font-medium ${isCompleted || isSkipped ? 'line-through text-muted-foreground' : ''}`}>
                {step.title}
              </h4>
              {step.isRequired && !isCompleted && !isSkipped && (
                <Badge variant="outline" className="text-xs text-amber-600">Required</Badge>
              )}
            </div>

            {!isSkipped && (
              <>
                <p className="text-sm text-muted-foreground">{step.description}</p>
                
                <div className="p-3 bg-muted/50 rounded-lg text-sm whitespace-pre-wrap">
                  {step.instructions}
                </div>

                {(step.estimatedTime || step.actionType) && (
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    {step.estimatedTime && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        ~{step.estimatedTime} min
                      </span>
                    )}
                    {step.actionType && step.actionType !== 'none' && (
                      <span className="flex items-center gap-1">
                        {ACTION_ICONS[step.actionType] && React.createElement(ACTION_ICONS[step.actionType], { className: 'h-3 w-3' })}
                        {step.actionType.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                )}

                {/* Quick Actions */}
                {isCurrent && (
                  <div className="pt-2 space-y-3">
                    {step.actionType === 'make_call' && convert.phone && (
                      <Button size="sm" variant="outline" asChild>
                        <a href={`tel:${convert.phone}`}>
                          <Phone className="h-4 w-4 mr-2" />
                          Call {convert.firstName}
                        </a>
                      </Button>
                    )}
                    {step.actionType === 'send_sms' && convert.phone && (
                      <Button size="sm" variant="outline" asChild>
                        <a href={`sms:${convert.phone}`}>
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Send SMS
                        </a>
                      </Button>
                    )}
                    {step.actionType === 'send_whatsapp' && convert.whatsapp && (
                      <Button size="sm" variant="outline" asChild>
                        <a href={`https://wa.me/${convert.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Open WhatsApp
                        </a>
                      </Button>
                    )}

                    <div className="space-y-2">
                      <label className="text-xs font-medium">Notes (optional)</label>
                      <Textarea 
                        value={notes} 
                        onChange={e => setNotes(e.target.value)}
                        placeholder="Add notes about this step..."
                        className="min-h-[60px]"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={() => onComplete(notes)} className="flex-1">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Complete
                      </Button>
                      {!step.isRequired && (
                        <Button variant="outline" onClick={() => onSkip(notes)}>
                          <SkipForward className="h-4 w-4 mr-2" />
                          Skip
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {isCompleted && stepExecution.notes && (
                  <div className="mt-2 p-2 bg-green-50 rounded text-sm">
                    <span className="font-medium">Notes: </span>
                    {stepExecution.notes}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default PlaybookExecutionViewer
