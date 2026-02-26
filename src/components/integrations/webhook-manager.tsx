'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Globe, Plus, RefreshCw, Trash2, CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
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

interface Webhook {
  id: string
  name: string
  url: string
  events: string
  isActive: boolean
  createdAt: string
  deliveries?: { id: string; status: string; createdAt: string }[]
}

interface WebhookManagerProps {
  clientId: string
}

const EVENT_TYPES = [
  { value: 'convert.created', label: 'Convert Created' },
  { value: 'convert.updated', label: 'Convert Updated' },
  { value: 'convert.stage_changed', label: 'Stage Changed' },
  { value: 'task.completed', label: 'Task Completed' },
  { value: 'alert.created', label: 'Alert Created' },
  { value: 'alert.resolved', label: 'Alert Resolved' },
  { value: 'interaction.logged', label: 'Interaction Logged' },
  { value: 'donation.received', label: 'Donation Received' },
]

export function WebhookManager({ clientId }: WebhookManagerProps) {
  const [webhooks, setWebhooks] = useState<Webhook[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [newWebhook, setNewWebhook] = useState({ name: '', url: '', events: [] as string[] })
  const [creating, setCreating] = useState(false)
  const { toast } = useToast()

  const fetchWebhooks = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/webhooks?clientId=${clientId}`)
      if (response.ok) {
        const data = await response.json()
        setWebhooks(data.webhooks || [])
      }
    } catch (error) {
      console.error('Failed to fetch webhooks:', error)
      toast({
        title: 'Error',
        description: 'Failed to load webhooks',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [clientId, toast])

  useEffect(() => {
    fetchWebhooks()
  }, [fetchWebhooks])

  const handleCreate = async () => {
    if (!newWebhook.name || !newWebhook.url || newWebhook.events.length === 0) {
      toast({
        title: 'Validation Error',
        description: 'Please fill all required fields',
        variant: 'destructive'
      })
      return
    }

    try {
      setCreating(true)
      const response = await fetch('/api/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          name: newWebhook.name,
          url: newWebhook.url,
          events: newWebhook.events
        })
      })

      if (response.ok) {
        const data = await response.json()
        setWebhooks(prev => [...prev, data.webhook])
        setIsCreateOpen(false)
        setNewWebhook({ name: '', url: '', events: [] })
        toast({
          title: 'Success',
          description: 'Webhook created successfully'
        })
      }
    } catch (error) {
      console.error('Failed to create webhook:', error)
      toast({
        title: 'Error',
        description: 'Failed to create webhook',
        variant: 'destructive'
      })
    } finally {
      setCreating(false)
    }
  }

  const handleToggle = async (webhook: Webhook) => {
    try {
      const response = await fetch(`/api/webhooks/${webhook.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !webhook.isActive })
      })

      if (response.ok) {
        setWebhooks(prev => prev.map(w => 
          w.id === webhook.id ? { ...w, isActive: !w.isActive } : w
        ))
        toast({
          title: 'Success',
          description: `Webhook ${webhook.isActive ? 'disabled' : 'enabled'}`
        })
      }
    } catch (error) {
      console.error('Failed to toggle webhook:', error)
      toast({
        title: 'Error',
        description: 'Failed to update webhook',
        variant: 'destructive'
      })
    }
  }

  const handleDelete = async (webhookId: string) => {
    if (!confirm('Are you sure you want to delete this webhook?')) return

    try {
      const response = await fetch(`/api/webhooks/${webhookId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setWebhooks(prev => prev.filter(w => w.id !== webhookId))
        toast({
          title: 'Success',
          description: 'Webhook deleted'
        })
      }
    } catch (error) {
      console.error('Failed to delete webhook:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete webhook',
        variant: 'destructive'
      })
    }
  }

  const parseEvents = (eventsStr: string) => {
    try {
      return JSON.parse(eventsStr)
    } catch {
      return []
    }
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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Webhooks
          </CardTitle>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="h-4 w-4 mr-2" />Add Webhook</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Webhook</DialogTitle>
                <DialogDescription>Add a new webhook endpoint</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input 
                    id="name" 
                    value={newWebhook.name}
                    onChange={e => setNewWebhook(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="My Webhook"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="url">URL</Label>
                  <Input 
                    id="url" 
                    value={newWebhook.url}
                    onChange={e => setNewWebhook(prev => ({ ...prev, url: e.target.value }))}
                    placeholder="https://example.com/webhook"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Events</Label>
                  <Select onValueChange={(value) => {
                    if (!newWebhook.events.includes(value)) {
                      setNewWebhook(prev => ({ ...prev, events: [...prev.events, value] }))
                    }
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select events" />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_TYPES.map(event => (
                        <SelectItem key={event.value} value={event.value}>
                          {event.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {newWebhook.events.map(event => (
                      <Badge key={event} variant="secondary" className="cursor-pointer"
                        onClick={() => setNewWebhook(prev => ({
                          ...prev,
                          events: prev.events.filter(e => e !== event)
                        }))}
                      >
                        {event} &times;
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={creating}>
                  {creating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <CardDescription>Manage webhook endpoints for events</CardDescription>
      </CardHeader>
      <CardContent>
        {webhooks.length === 0 ? (
          <div className="text-center py-8">
            <Globe className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No webhooks configured</p>
          </div>
        ) : (
          <div className="space-y-4">
            {webhooks.map((webhook) => {
              const events = parseEvents(webhook.events)
              return (
                <div key={webhook.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">{webhook.name}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant={webhook.isActive ? 'default' : 'secondary'}>
                        {webhook.isActive ? 'active' : 'inactive'}
                      </Badge>
                      <Button size="sm" variant="ghost" onClick={() => handleToggle(webhook)}>
                        {webhook.isActive ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(webhook.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <code className="text-xs bg-muted px-2 py-1 rounded block mb-2 truncate">
                    {webhook.url}
                  </code>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex gap-1 flex-wrap">
                      {events.map((e: string, i: number) => (
                        <Badge key={i} variant="outline" className="text-xs">{e}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
