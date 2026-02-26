'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Link2, Plus, RefreshCw, Settings, CheckCircle, XCircle, AlertCircle, Loader2, MessageSquare, Calendar, CreditCard, Slack, Mail, Trash2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Integration {
  id: string
  type: string
  name: string
  status: string
  lastSyncAt: string | null
  config: string
  syncFrequency: string | null
  errorCount: number
  lastError: string | null
  createdAt: string
}

interface IntegrationHubEnhancedProps {
  clientId: string
}

const integrationIcons: Record<string, React.ReactNode> = {
  telegram: <MessageSquare className="h-5 w-5" />,
  google: <Calendar className="h-5 w-5" />,
  slack: <Slack className="h-5 w-5" />,
  mailchimp: <Mail className="h-5 w-5" />,
  payment: <CreditCard className="h-5 w-5" />,
  default: <Link2 className="h-5 w-5" />
}

export function IntegrationHubEnhanced({ clientId }: IntegrationHubEnhancedProps) {
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [loading, setLoading] = useState(true)
  const [syncingId, setSyncingId] = useState<string | null>(null)
  const { toast } = useToast()

  const fetchIntegrations = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/integrations?clientId=${clientId}`)
      if (response.ok) {
        const data = await response.json()
        setIntegrations(data.integrations || [])
      }
    } catch (error) {
      console.error('Failed to fetch integrations:', error)
      toast({
        title: 'Error',
        description: 'Failed to load integrations',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [clientId, toast])

  useEffect(() => {
    fetchIntegrations()
  }, [fetchIntegrations])

  const handleToggle = async (integration: Integration) => {
    const newStatus = integration.status === 'connected' ? 'disconnected' : 'connected'
    
    try {
      const response = await fetch(`/api/integrations/${integration.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })

      if (response.ok) {
        setIntegrations(prev => prev.map(i => 
          i.id === integration.id ? { ...i, status: newStatus } : i
        ))
        toast({
          title: 'Success',
          description: `Integration ${newStatus === 'connected' ? 'enabled' : 'disabled'}`
        })
      }
    } catch (error) {
      console.error('Failed to toggle integration:', error)
      toast({
        title: 'Error',
        description: 'Failed to update integration',
        variant: 'destructive'
      })
    }
  }

  const handleSync = async (integrationId: string) => {
    try {
      setSyncingId(integrationId)
      const response = await fetch(`/api/integrations/${integrationId}`, {
        method: 'POST'
      })

      if (response.ok) {
        toast({
          title: 'Sync Started',
          description: 'Integration sync has been initiated'
        })
        // Refresh after a short delay
        setTimeout(fetchIntegrations, 2000)
      }
    } catch (error) {
      console.error('Failed to sync integration:', error)
      toast({
        title: 'Error',
        description: 'Failed to start sync',
        variant: 'destructive'
      })
    } finally {
      setSyncingId(null)
    }
  }

  const handleDelete = async (integrationId: string) => {
    if (!confirm('Are you sure you want to delete this integration?')) return

    try {
      const response = await fetch(`/api/integrations/${integrationId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setIntegrations(prev => prev.filter(i => i.id !== integrationId))
        toast({
          title: 'Success',
          description: 'Integration deleted'
        })
      }
    } catch (error) {
      console.error('Failed to delete integration:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete integration',
        variant: 'destructive'
      })
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'connected': return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Connected</Badge>
      case 'error': return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Error</Badge>
      case 'pending': return <Badge variant="secondary"><AlertCircle className="h-3 w-3 mr-1" />Pending</Badge>
      case 'disconnected': return <Badge variant="outline">Disconnected</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  const formatLastSync = (lastSyncAt: string | null) => {
    if (!lastSyncAt) return 'Never'
    const date = new Date(lastSyncAt)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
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
          <div>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="h-5 w-5" />
              Integration Hub
            </CardTitle>
            <CardDescription>Manage third-party connections</CardDescription>
          </div>
          <Button size="sm" onClick={fetchIntegrations}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {integrations.length === 0 ? (
          <div className="text-center py-8">
            <Link2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-4">No integrations configured</p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Integration
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {integrations.map((integration) => (
              <div key={integration.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-muted">
                    {integrationIcons[integration.type] || integrationIcons.default}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{integration.name}</p>
                      {getStatusBadge(integration.status)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Last synced: {formatLastSync(integration.lastSyncAt)}
                    </p>
                    {integration.lastError && (
                      <p className="text-xs text-red-500">{integration.lastError}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    size="icon" 
                    variant="ghost"
                    onClick={() => handleSync(integration.id)}
                    disabled={syncingId === integration.id}
                  >
                    {syncingId === integration.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                  </Button>
                  <Button size="icon" variant="ghost">
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Switch 
                    checked={integration.status === 'connected'} 
                    onCheckedChange={() => handleToggle(integration)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
