'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Bell, Loader2, Plus, Trash2 } from 'lucide-react'

interface AlertRule {
  id: string
  name: string
  condition: string
  threshold: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  isEnabled: boolean
}

const DEFAULT_RULES: AlertRule[] = [
  { id: '1', name: 'Health Score Critical', condition: 'health_score_below', threshold: 40, severity: 'critical', isEnabled: true },
  { id: '2', name: 'Health Score Warning', condition: 'health_score_below', threshold: 60, severity: 'high', isEnabled: true },
  { id: '3', name: 'No Contact 14 Days', condition: 'no_contact_days', threshold: 14, severity: 'medium', isEnabled: true },
  { id: '4', name: 'No Contact 30 Days', condition: 'no_contact_days', threshold: 30, severity: 'high', isEnabled: true },
  { id: '5', name: 'Missed 3 Services', condition: 'missed_services', threshold: 3, severity: 'medium', isEnabled: true },
]

const CONDITIONS = [
  { value: 'health_score_below', label: 'Health Score Below' },
  { value: 'no_contact_days', label: 'No Contact for Days' },
  { value: 'missed_services', label: 'Missed Consecutive Services' },
  { value: 'stage_stagnant', label: 'Stuck in Stage for Days' },
]

export function AlertRules() {
  const [rules, setRules] = useState<AlertRule[]>(DEFAULT_RULES)
  const [saving, setSaving] = useState(false)

  const handleToggle = (id: string) => {
    setRules(prev => prev.map(r => 
      r.id === id ? { ...r, isEnabled: !r.isEnabled } : r
    ))
  }

  const handleUpdate = (id: string, field: keyof AlertRule, value: any) => {
    setRules(prev => prev.map(r =>
      r.id === id ? { ...r, [field]: value } : r
    ))
  }

  const handleAdd = () => {
    const newRule: AlertRule = {
      id: Date.now().toString(),
      name: 'New Alert Rule',
      condition: 'health_score_below',
      threshold: 50,
      severity: 'medium',
      isEnabled: true
    }
    setRules(prev => [...prev, newRule])
  }

  const handleDelete = (id: string) => {
    setRules(prev => prev.filter(r => r.id !== id))
    toast.success('Rule deleted')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      toast.success('Alert rules saved')
    } catch (error) {
      toast.error('Failed to save rules')
    } finally {
      setSaving(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800'
      case 'high': return 'bg-orange-100 text-orange-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Alert Rules</CardTitle>
            <CardDescription>Configure automatic alert triggers</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-2" />
              Add Rule
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {rules.map(rule => (
            <div key={rule.id} className="flex items-center gap-4 p-4 rounded-lg border">
              <Switch
                checked={rule.isEnabled}
                onCheckedChange={() => handleToggle(rule.id)}
              />
              
              <div className="flex-1 grid grid-cols-4 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Rule Name</Label>
                  <Input
                    value={rule.name}
                    onChange={(e) => handleUpdate(rule.id, 'name', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Condition</Label>
                  <Select value={rule.condition} onValueChange={(v) => handleUpdate(rule.id, 'condition', v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CONDITIONS.map(c => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Threshold</Label>
                  <Input
                    type="number"
                    value={rule.threshold}
                    onChange={(e) => handleUpdate(rule.id, 'threshold', parseInt(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Severity</Label>
                  <Select value={rule.severity} onValueChange={(v: any) => handleUpdate(rule.id, 'severity', v)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Badge className={getSeverityColor(rule.severity)}>
                {rule.severity}
              </Badge>

              <Button variant="ghost" size="sm" onClick={() => handleDelete(rule.id)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}

          {rules.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No alert rules configured</p>
              <p className="text-sm">Click "Add Rule" to create your first alert rule</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
