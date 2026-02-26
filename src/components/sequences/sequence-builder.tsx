'use client'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select'
import { Plus, Edit, Trash2, Users, Loader2 } from 'lucide-react'

interface Sequence {
  id: string
  name: string
  triggerType: string
  isActive: boolean
  createdAt: string
  steps: Array<{ id: string; order: number; type: string; config: string }>
  _count?: { enrollments: number }
}

const TRIGGER_TYPES = [
  { value: 'new_convert', label: 'New Convert' },
  { value: 'stage_change', label: 'Stage Change' },
  { value: 'score_drop', label: 'Health Score Drop' },
  { value: 'tag_added', label: 'Tag Added' },
  { value: 'manual', label: 'Manual' },
  { value: 'date_based', label: 'Date Based' },
]

const ACTION_TYPES = [
  { value: 'send_sms', label: 'Send SMS' },
  { value: 'send_email', label: 'Send Email' },
  { value: 'create_task', label: 'Create Task' },
  { value: 'change_stage', label: 'Change Stage' },
  { value: 'add_tag', label: 'Add Tag' },
  { value: 'assign_worker', label: 'Assign Worker' },
  { value: 'notify_user', label: 'Notify User' },
  { value: 'wait', label: 'Wait' },
]

export function SequenceBuilder() {
  const [sequences, setSequences] = useState<Sequence[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSequence, setEditingSequence] = useState<Sequence | null>(null)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState('')
  const [triggerType, setTriggerType] = useState('new_convert')
  const [steps, setSteps] = useState<Array<{ type: string; config: Record<string, string>; delayHours: number }>>([
    { type: 'send_sms', config: { message: '' }, delayHours: 0 }
  ])

  const fetchSequences = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/sequences?clientId=client-1')
      const data = await res.json()
      setSequences(data.sequences || [])
    } catch (error) {
      toast.error('Failed to fetch sequences')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSequences()
  }, [])

  const handleOpenDialog = (sequence?: Sequence) => {
    if (sequence) {
      setEditingSequence(sequence)
      setName(sequence.name)
      setTriggerType(sequence.triggerType)
      setSteps(sequence.steps.map(s => ({
        type: s.type,
        config: JSON.parse(s.config || '{}'),
        delayHours: 0
      })))
    } else {
      setEditingSequence(null)
      setName('')
      setTriggerType('new_convert')
      setSteps([{ type: 'send_sms', config: { message: '' }, delayHours: 0 }])
    }
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Name is required')
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/sequences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: 'client-1',
          name,
          triggerType,
          steps
        })
      })

      if (!res.ok) throw new Error('Failed to save')

      toast.success(editingSequence ? 'Sequence updated' : 'Sequence created')
      setDialogOpen(false)
      fetchSequences()
    } catch (error) {
      toast.error('Failed to save sequence')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (sequence: Sequence) => {
    try {
      await fetch(`/api/sequences/${sequence.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !sequence.isActive })
      })
      fetchSequences()
    } catch (error) {
      toast.error('Failed to update sequence')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this sequence?')) return

    try {
      await fetch(`/api/sequences/${id}`, { method: 'DELETE' })
      toast.success('Sequence deleted')
      fetchSequences()
    } catch (error) {
      toast.error('Failed to delete sequence')
    }
  }

  const addStep = () => {
    setSteps([...steps, { type: 'send_sms', config: { message: '' }, delayHours: 0 }])
  }

  const removeStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index))
  }

  const updateStep = (index: number, field: string, value: any) => {
    const updated = [...steps]
    if (field === 'type') {
      updated[index] = { ...updated[index], type: value }
    } else if (field === 'delayHours') {
      updated[index] = { ...updated[index], delayHours: parseInt(value) || 0 }
    } else {
      updated[index] = {
        ...updated[index],
        config: { ...updated[index].config, [field]: value }
      }
    }
    setSteps(updated)
  }

  const getTriggerLabel = (type: string) => {
    return TRIGGER_TYPES.find(t => t.value === type)?.label || type
  }

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Automation Sequences</CardTitle>
            <CardDescription>Create automated follow-up workflows</CardDescription>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            New Sequence
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Trigger</TableHead>
              <TableHead>Steps</TableHead>
              <TableHead>Enrolled</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sequences.map(sequence => (
              <TableRow key={sequence.id}>
                <TableCell className="font-medium">{sequence.name}</TableCell>
                <TableCell>
                  <Badge variant="outline">{getTriggerLabel(sequence.triggerType)}</Badge>
                </TableCell>
                <TableCell>{sequence.steps?.length || 0} steps</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {sequence._count?.enrollments || 0}
                  </div>
                </TableCell>
                <TableCell>
                  <Switch
                    checked={sequence.isActive}
                    onCheckedChange={() => handleToggleActive(sequence)}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(sequence)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(sequence.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {sequences.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No sequences found. Create your first automation!
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSequence ? 'Edit Sequence' : 'Create Sequence'}</DialogTitle>
            <DialogDescription>
              Define trigger and actions for automated follow-up
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Sequence Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., New Convert Welcome" />
            </div>

            <div>
              <Label>Trigger</Label>
              <Select value={triggerType} onValueChange={setTriggerType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TRIGGER_TYPES.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Steps</Label>
                <Button variant="outline" size="sm" onClick={addStep}>
                  <Plus className="h-4 w-4 mr-1" /> Add Step
                </Button>
              </div>

              <div className="space-y-3">
                {steps.map((step, index) => (
                  <div key={index} className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium w-6">{index + 1}.</span>
                      <Select value={step.type} onValueChange={(v) => updateStep(index, 'type', v)}>
                        <SelectTrigger className="flex-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ACTION_TYPES.map(a => (
                            <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button variant="ghost" size="sm" onClick={() => removeStep(index)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {step.type === 'send_sms' && (
                      <Input
                        placeholder="Message template..."
                        value={step.config.message || ''}
                        onChange={(e) => updateStep(index, 'message', e.target.value)}
                      />
                    )}

                    {step.type === 'send_email' && (
                      <div className="space-y-2">
                        <Input
                          placeholder="Subject"
                          value={step.config.subject || ''}
                          onChange={(e) => updateStep(index, 'subject', e.target.value)}
                        />
                        <Input
                          placeholder="Body"
                          value={step.config.body || ''}
                          onChange={(e) => updateStep(index, 'body', e.target.value)}
                        />
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-2">
                      <Label className="text-xs">Delay (hours):</Label>
                      <Input
                        type="number"
                        className="w-20"
                        value={step.delayHours}
                        onChange={(e) => updateStep(index, 'delayHours', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingSequence ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
