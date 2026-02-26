'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import { 
  Book, Plus, Trash2, GripVertical, Clock, CheckCircle, AlertCircle,
  Loader2, ChevronUp, ChevronDown, Save, X, Edit, Copy, Eye
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface PlaybookStep {
  id?: string
  order: number
  title: string
  description: string
  instructions: string
  actionType?: string
  actionConfig?: Record<string, any>
  estimatedTime?: number
  isRequired: boolean
}

interface Playbook {
  id?: string
  name: string
  description?: string
  category: string
  targetStages?: string[]
  targetTags?: string[]
  isActive: boolean
  isDefault: boolean
  steps: PlaybookStep[]
}

interface PlaybookBuilderProps {
  clientId: string
}

const CATEGORIES = [
  { value: 'welcome', label: 'Welcome & Onboarding' },
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'counseling', label: 'Counseling' },
  { value: 'prayer', label: 'Prayer Support' },
  { value: 'visitation', label: 'Visitation' },
  { value: 'discipleship', label: 'Discipleship' },
]

const ACTION_TYPES = [
  { value: 'send_sms', label: 'Send SMS' },
  { value: 'send_whatsapp', label: 'Send WhatsApp' },
  { value: 'make_call', label: 'Make Phone Call' },
  { value: 'schedule_visit', label: 'Schedule Visit' },
  { value: 'create_task', label: 'Create Task' },
  { value: 'add_note', label: 'Add Note' },
  { value: 'send_email', label: 'Send Email' },
  { value: 'none', label: 'No Automated Action' },
]

const STAGES = [
  { value: 'new', label: 'New' },
  { value: 'in_follow_up', label: 'In Follow-up' },
  { value: 'in_classes', label: 'In Classes' },
  { value: 'in_department', label: 'In Department' },
  { value: 'in_fellowship', label: 'In Fellowship' },
  { value: 'established', label: 'Established' },
]

const DEFAULT_PLAYBOOKS: Partial<Playbook>[] = [
  {
    name: 'New Convert Welcome',
    description: 'Comprehensive welcome process for new converts',
    category: 'welcome',
    isDefault: true,
    steps: [
      { order: 1, title: 'Send Welcome SMS', description: 'Send initial welcome message', instructions: 'Send a warm welcome SMS to the convert. Use the approved template and personalize with their name.', actionType: 'send_sms', estimatedTime: 5, isRequired: true },
      { order: 2, title: 'Welcome Phone Call', description: 'Make personal welcome call', instructions: 'Call the convert within 24-48 hours. Introduce yourself, ask about their decision, answer questions, and invite them to the next service.', actionType: 'make_call', estimatedTime: 15, isRequired: true },
      { order: 3, title: 'Add to WhatsApp Group', description: 'Add to new converts group', instructions: 'Add the convert to the new converts WhatsApp group for ongoing communication and announcements.', actionType: 'none', estimatedTime: 2, isRequired: true },
      { order: 4, title: 'Schedule First Visit', description: 'Plan first home/work visit', instructions: 'Coordinate with the convert to schedule a visit at their home or workplace within the first week.', actionType: 'schedule_visit', estimatedTime: 10, isRequired: true },
      { order: 5, title: 'Assign to Foundation Class', description: 'Enroll in foundation classes', instructions: 'Register the convert for the next batch of foundation classes. Inform them of the schedule.', actionType: 'create_task', estimatedTime: 5, isRequired: true },
    ]
  },
  {
    name: 'At-Risk Follow-up',
    description: 'Intensive follow-up for converts showing disengagement signs',
    category: 'follow_up',
    targetStages: ['in_follow_up', 'in_classes'],
    steps: [
      { order: 1, title: 'Review History', description: 'Review all past interactions', instructions: 'Before reaching out, review all notes, interactions, and attendance records to understand the context.', actionType: 'none', estimatedTime: 10, isRequired: true },
      { order: 2, title: 'Personal Call', description: 'Make personal follow-up call', instructions: 'Call with empathy. Ask how they\'re doing, listen actively, and identify any challenges they may be facing.', actionType: 'make_call', estimatedTime: 20, isRequired: true },
      { order: 3, title: 'Offer Support', description: 'Offer specific support', instructions: 'Based on the conversation, offer specific support - prayer, counseling, visit, or connection to a department.', actionType: 'add_note', estimatedTime: 5, isRequired: true },
      { order: 4, title: 'Schedule Follow-up', description: 'Schedule next check-in', instructions: 'Set a specific date for the next follow-up within 3-5 days.', actionType: 'create_task', estimatedTime: 3, isRequired: true },
    ]
  },
]

export function PlaybookBuilder({ clientId }: PlaybookBuilderProps) {
  const [playbooks, setPlaybooks] = useState<Playbook[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingPlaybook, setEditingPlaybook] = useState<Playbook | null>(null)
  const [showDialog, setShowDialog] = useState(false)
  const [previewPlaybook, setPreviewPlaybook] = useState<Playbook | null>(null)

  const { toast } = useToast()

  const fetchPlaybooks = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/playbooks?clientId=${clientId}`)
      const data = await res.json()
      setPlaybooks(data.playbooks || [])
    } catch (error) {
      console.error('Failed to fetch playbooks:', error)
      toast({ title: 'Error', description: 'Failed to load playbooks', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [clientId, toast])

  useEffect(() => {
    fetchPlaybooks()
  }, [fetchPlaybooks])

  const createEmptyPlaybook = (): Playbook => ({
    name: '',
    description: '',
    category: 'welcome',
    isActive: true,
    isDefault: false,
    steps: [
      { order: 1, title: '', description: '', instructions: '', isRequired: true }
    ]
  })

  const handleSave = async (playbook: Playbook) => {
    if (!playbook.name.trim()) {
      toast({ title: 'Error', description: 'Playbook name is required', variant: 'destructive' })
      return
    }

    try {
      setSaving(true)
      const url = '/api/playbooks'
      const method = playbook.id ? 'PUT' : 'POST'
      const body = playbook.id 
        ? { id: playbook.id, ...playbook }
        : { clientId, ...playbook }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (res.ok) {
        toast({ title: 'Success', description: `Playbook ${playbook.id ? 'updated' : 'created'}` })
        setShowDialog(false)
        setEditingPlaybook(null)
        fetchPlaybooks()
      } else {
        throw new Error('Failed to save')
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to save playbook', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this playbook?')) return

    try {
      const res = await fetch(`/api/playbooks/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast({ title: 'Success', description: 'Playbook deleted' })
        fetchPlaybooks()
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to delete playbook', variant: 'destructive' })
    }
  }

  const handleSeedDefaults = async () => {
    if (!confirm('This will create default playbooks. Continue?')) return

    try {
      let created = 0
      for (const playbook of DEFAULT_PLAYBOOKS) {
        const res = await fetch('/api/playbooks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId, ...playbook })
        })
        if (res.ok) created++
      }
      toast({ title: 'Success', description: `Created ${created} default playbooks` })
      fetchPlaybooks()
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to seed playbooks', variant: 'destructive' })
    }
  }

  const addStep = (playbook: Playbook, setPlaybook: (p: Playbook) => void) => {
    const newStep: PlaybookStep = {
      order: playbook.steps.length + 1,
      title: '',
      description: '',
      instructions: '',
      isRequired: true
    }
    setPlaybook({ ...playbook, steps: [...playbook.steps, newStep] })
  }

  const removeStep = (playbook: Playbook, setPlaybook: (p: Playbook) => void, index: number) => {
    if (playbook.steps.length <= 1) return
    const newSteps = playbook.steps
      .filter((_, i) => i !== index)
      .map((s, i) => ({ ...s, order: i + 1 }))
    setPlaybook({ ...playbook, steps: newSteps })
  }

  const moveStep = (playbook: Playbook, setPlaybook: (p: Playbook) => void, index: number, direction: 'up' | 'down') => {
    const newSteps = [...playbook.steps]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= newSteps.length) return
    ;[newSteps[index], newSteps[targetIndex]] = [newSteps[targetIndex], newSteps[index]]
    newSteps.forEach((s, i) => s.order = i + 1)
    setPlaybook({ ...playbook, steps: newSteps })
  }

  const updateStep = (playbook: Playbook, setPlaybook: (p: Playbook) => void, index: number, field: keyof PlaybookStep, value: any) => {
    const newSteps = [...playbook.steps]
    newSteps[index] = { ...newSteps[index], [field]: value }
    setPlaybook({ ...playbook, steps: newSteps })
  }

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
          <h3 className="text-lg font-semibold">Playbook Library</h3>
          <p className="text-sm text-muted-foreground">Create step-by-step guides for workers</p>
        </div>
        <div className="flex gap-2">
          {playbooks.length === 0 && (
            <Button variant="outline" onClick={handleSeedDefaults}>
              <Copy className="h-4 w-4 mr-2" />
              Add Defaults
            </Button>
          )}
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button onClick={() => { setEditingPlaybook(createEmptyPlaybook()); setShowDialog(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                Create Playbook
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>

      {playbooks.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Book className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">No Playbooks Yet</h3>
            <p className="text-muted-foreground mb-4">
              Playbooks are step-by-step guides for workers to follow up with converts manually.
            </p>
            <Button onClick={handleSeedDefaults}>
              <Copy className="h-4 w-4 mr-2" />
              Add Default Playbooks
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {playbooks.map(playbook => (
            <Card key={playbook.id} className={!playbook.isActive ? 'opacity-60' : ''}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{playbook.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {CATEGORIES.find(c => c.value === playbook.category)?.label}
                    </CardDescription>
                  </div>
                  {playbook.isDefault && <Badge variant="secondary">Default</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {playbook.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{playbook.description}</p>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Book className="h-4 w-4" />
                  {playbook.steps?.length || 0} steps
                </div>
                {playbook.targetStages && playbook.targetStages.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {playbook.targetStages.slice(0, 3).map(stage => (
                      <Badge key={stage} variant="outline" className="text-xs">
                        {STAGES.find(s => s.value === stage)?.label}
                      </Badge>
                    ))}
                    {playbook.targetStages.length > 3 && (
                      <Badge variant="outline" className="text-xs">+{playbook.targetStages.length - 3}</Badge>
                    )}
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => setPreviewPlaybook(playbook)}>
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setEditingPlaybook(playbook); setShowDialog(true); }}>
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => playbook.id && handleDelete(playbook.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit/Create Dialog */}
      <Dialog open={showDialog && !!editingPlaybook} onOpenChange={(open) => { setShowDialog(open); if (!open) setEditingPlaybook(null); }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{editingPlaybook?.id ? 'Edit Playbook' : 'Create Playbook'}</DialogTitle>
            <DialogDescription>Define steps for workers to follow</DialogDescription>
          </DialogHeader>
          
          {editingPlaybook && (
            <PlaybookEditor 
              playbook={editingPlaybook} 
              onSave={handleSave} 
              onCancel={() => { setShowDialog(false); setEditingPlaybook(null); }}
              saving={saving}
              onAddStep={() => addStep(editingPlaybook, setEditingPlaybook)}
              onRemoveStep={(i) => removeStep(editingPlaybook, setEditingPlaybook, i)}
              onMoveStep={(i, d) => moveStep(editingPlaybook, setEditingPlaybook, i, d)}
              onUpdateStep={(i, f, v) => updateStep(editingPlaybook, setEditingPlaybook, i, f, v)}
              onUpdate={(p) => setEditingPlaybook(p)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={!!previewPlaybook} onOpenChange={(open) => { if (!open) setPreviewPlaybook(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>{previewPlaybook?.name}</DialogTitle>
            <DialogDescription>{previewPlaybook?.description}</DialogDescription>
          </DialogHeader>
          {previewPlaybook && (
            <ScrollArea className="h-[60vh]">
              <div className="space-y-4 pr-4">
                {previewPlaybook.steps.map((step, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-medium">
                        {step.order}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{step.title}</h4>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                        <div className="mt-2 p-3 bg-muted rounded text-sm whitespace-pre-wrap">
                          {step.instructions}
                        </div>
                        <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                          {step.estimatedTime && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {step.estimatedTime} min
                            </span>
                          )}
                          {step.actionType && step.actionType !== 'none' && (
                            <Badge variant="outline" className="text-xs">
                              {ACTION_TYPES.find(a => a.value === step.actionType)?.label}
                            </Badge>
                          )}
                          {step.isRequired && (
                            <Badge variant="outline" className="text-xs text-amber-600">Required</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Playbook Editor Component
function PlaybookEditor({ 
  playbook, 
  onSave, 
  onCancel, 
  saving,
  onAddStep,
  onRemoveStep,
  onMoveStep,
  onUpdateStep,
  onUpdate
}: { 
  playbook: Playbook
  onSave: (p: Playbook) => void
  onCancel: () => void
  saving: boolean
  onAddStep: () => void
  onRemoveStep: (index: number) => void
  onMoveStep: (index: number, direction: 'up' | 'down') => void
  onUpdateStep: (index: number, field: keyof PlaybookStep, value: any) => void
  onUpdate: (p: Playbook) => void
}) {
  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <Tabs defaultValue="details" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="flex-shrink-0">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="steps">Steps ({playbook.steps.length})</TabsTrigger>
          <TabsTrigger value="targeting">Targeting</TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1">
          <TabsContent value="details" className="space-y-4 p-1">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={playbook.name} onChange={e => onUpdate({ ...playbook, name: e.target.value })} placeholder="e.g., New Convert Welcome" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={playbook.category} onValueChange={v => onUpdate({ ...playbook, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={playbook.description || ''} onChange={e => onUpdate({ ...playbook, description: e.target.value })} placeholder="Brief description of this playbook's purpose" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="active">Active</Label>
              <Switch id="active" checked={playbook.isActive} onCheckedChange={v => onUpdate({ ...playbook, isActive: v })} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="default">Default for Category</Label>
              <Switch id="default" checked={playbook.isDefault} onCheckedChange={v => onUpdate({ ...playbook, isDefault: v })} />
            </div>
          </TabsContent>

          <TabsContent value="steps" className="space-y-4 p-1">
            <div className="space-y-3">
              {playbook.steps.map((step, index) => (
                <Card key={index}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col gap-1">
                          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => onMoveStep(index, 'up')} disabled={index === 0}>
                            <ChevronUp className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => onMoveStep(index, 'down')} disabled={index === playbook.steps.length - 1}>
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </div>
                        <span className="font-medium">Step {step.order}</span>
                      </div>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => onRemoveStep(index)} disabled={playbook.steps.length <= 1}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Title *</Label>
                        <Input value={step.title} onChange={e => onUpdateStep(index, 'title', e.target.value)} placeholder="e.g., Welcome Call" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Description</Label>
                        <Input value={step.description} onChange={e => onUpdateStep(index, 'description', e.target.value)} placeholder="Brief description" />
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <Label className="text-xs">Instructions for Worker</Label>
                      <Textarea 
                        value={step.instructions} 
                        onChange={e => onUpdateStep(index, 'instructions', e.target.value)} 
                        placeholder="Detailed instructions for the worker to follow..."
                        className="min-h-[80px]"
                      />
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Action Type</Label>
                        <Select value={step.actionType || 'none'} onValueChange={v => onUpdateStep(index, 'actionType', v)}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {ACTION_TYPES.map(a => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Est. Time (min)</Label>
                        <Input type="number" value={step.estimatedTime || ''} onChange={e => onUpdateStep(index, 'estimatedTime', parseInt(e.target.value) || undefined)} placeholder="15" />
                      </div>
                      <div className="flex items-end gap-2 pb-1">
                        <Switch checked={step.isRequired} onCheckedChange={v => onUpdateStep(index, 'isRequired', v)} />
                        <Label className="text-xs">Required</Label>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <Button variant="outline" className="w-full" onClick={onAddStep}>
              <Plus className="h-4 w-4 mr-2" />
              Add Step
            </Button>
          </TabsContent>

          <TabsContent value="targeting" className="space-y-4 p-1">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Target Stages</Label>
                <p className="text-xs text-muted-foreground">Show this playbook for converts in these stages</p>
                <div className="grid grid-cols-2 gap-2">
                  {STAGES.map(stage => (
                    <div key={stage.value} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`stage-${stage.value}`}
                        checked={playbook.targetStages?.includes(stage.value) || false}
                        onChange={(e) => {
                          const current = playbook.targetStages || []
                          const updated = e.target.checked 
                            ? [...current, stage.value]
                            : current.filter(s => s !== stage.value)
                          onUpdate({ ...playbook, targetStages: updated })
                        }}
                        className="rounded"
                      />
                      <Label htmlFor={`stage-${stage.value}`} className="text-sm font-normal">{stage.label}</Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>

      <DialogFooter className="flex-shrink-0 border-t pt-4">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(playbook)} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save Playbook
        </Button>
      </DialogFooter>
    </div>
  )
}

export default PlaybookBuilder
