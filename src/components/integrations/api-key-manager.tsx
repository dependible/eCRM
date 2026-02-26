'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Key, Plus, Copy, Trash2, Eye, EyeOff, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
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

interface ApiKey {
  id: string
  name: string
  scopes: string
  rateLimit: number
  lastUsedAt: string | null
  expiresAt: string | null
  isActive: boolean
  createdAt: string
  key?: string // Only shown on creation
}

interface ApiKeyManagerProps {
  clientId: string
}

const AVAILABLE_SCOPES = [
  { value: 'converts:read', label: 'Read Converts' },
  { value: 'converts:write', label: 'Write Converts' },
  { value: 'tasks:read', label: 'Read Tasks' },
  { value: 'tasks:write', label: 'Write Tasks' },
  { value: 'alerts:read', label: 'Read Alerts' },
  { value: 'alerts:write', label: 'Write Alerts' },
  { value: 'analytics:read', label: 'Read Analytics' },
  { value: 'webhooks:manage', label: 'Manage Webhooks' },
]

export function ApiKeyManager({ clientId }: ApiKeyManagerProps) {
  const [keys, setKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>([])
  const [creating, setCreating] = useState(false)
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const fetchKeys = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/api-keys?clientId=${clientId}`)
      if (response.ok) {
        const data = await response.json()
        setKeys(data.apiKeys || [])
      }
    } catch (error) {
      console.error('Failed to fetch API keys:', error)
      toast({
        title: 'Error',
        description: 'Failed to load API keys',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [clientId, toast])

  useEffect(() => {
    fetchKeys()
  }, [fetchKeys])

  const handleCreate = async () => {
    if (!newKeyName) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a name for the API key',
        variant: 'destructive'
      })
      return
    }

    try {
      setCreating(true)
      const response = await fetch('/api/api-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          name: newKeyName,
          scopes: newKeyScopes,
          rateLimit: 1000
        })
      })

      if (response.ok) {
        const data = await response.json()
        setKeys(prev => [...prev, data.apiKey])
        setNewlyCreatedKey(data.apiKey.key)
        setNewKeyName('')
        setNewKeyScopes([])
        toast({
          title: 'Success',
          description: 'API key created. Copy it now - it won\'t be shown again!'
        })
      }
    } catch (error) {
      console.error('Failed to create API key:', error)
      toast({
        title: 'Error',
        description: 'Failed to create API key',
        variant: 'destructive'
      })
    } finally {
      setCreating(false)
    }
  }

  const handleCopy = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast({
        title: 'Copied',
        description: 'API key copied to clipboard'
      })
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to copy',
        variant: 'destructive'
      })
    }
  }

  const handleDelete = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) return

    try {
      const response = await fetch(`/api/api-keys/${keyId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setKeys(prev => prev.filter(k => k.id !== keyId))
        toast({
          title: 'Success',
          description: 'API key revoked'
        })
      }
    } catch (error) {
      console.error('Failed to delete API key:', error)
      toast({
        title: 'Error',
        description: 'Failed to revoke API key',
        variant: 'destructive'
      })
    }
  }

  const handleToggleScope = (scope: string) => {
    setNewKeyScopes(prev => 
      prev.includes(scope) 
        ? prev.filter(s => s !== scope)
        : [...prev, scope]
    )
  }

  const parseScopes = (scopesStr: string) => {
    try {
      return JSON.parse(scopesStr)
    } catch {
      return []
    }
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Never'
    return new Date(dateStr).toLocaleDateString()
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
            <Key className="h-5 w-5" />
            API Keys
          </CardTitle>
          <Dialog open={isCreateOpen} onOpenChange={(open) => {
            setIsCreateOpen(open)
            if (!open) setNewlyCreatedKey(null)
          }}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="h-4 w-4 mr-2" />Create Key</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create API Key</DialogTitle>
                <DialogDescription>
                  {newlyCreatedKey 
                    ? 'Your API key has been created. Copy it now - it won\'t be shown again!'
                    : 'Generate a new API key for programmatic access'
                  }
                </DialogDescription>
              </DialogHeader>
              {newlyCreatedKey ? (
                <div className="space-y-4 py-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium text-green-800">API Key Created</span>
                    </div>
                    <code className="text-sm bg-white px-3 py-2 rounded border block break-all">
                      {newlyCreatedKey}
                    </code>
                    <Button 
                      size="sm" 
                      className="mt-2"
                      onClick={() => handleCopy(newlyCreatedKey)}
                    >
                      {copied ? <CheckCircle className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                      {copied ? 'Copied!' : 'Copy Key'}
                    </Button>
                  </div>
                  <p className="text-sm text-amber-600 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Store this key securely. It will not be shown again.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="keyName">Key Name</Label>
                    <Input 
                      id="keyName" 
                      value={newKeyName}
                      onChange={e => setNewKeyName(e.target.value)}
                      placeholder="e.g., Production Server"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Permissions</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {AVAILABLE_SCOPES.map(scope => (
                        <label key={scope.value} className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-muted">
                          <input
                            type="checkbox"
                            checked={newKeyScopes.includes(scope.value)}
                            onChange={() => handleToggleScope(scope.value)}
                            className="rounded"
                          />
                          <span className="text-sm">{scope.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <DialogFooter>
                {!newlyCreatedKey && (
                  <>
                    <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreate} disabled={creating}>
                      {creating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      Create
                    </Button>
                  </>
                )}
                {newlyCreatedKey && (
                  <Button onClick={() => setIsCreateOpen(false)}>Done</Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <CardDescription>Manage API keys for integrations</CardDescription>
      </CardHeader>
      <CardContent>
        {keys.length === 0 ? (
          <div className="text-center py-8">
            <Key className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No API keys configured</p>
          </div>
        ) : (
          <div className="space-y-4">
            {keys.map((key) => {
              const scopes = parseScopes(key.scopes)
              return (
                <div key={key.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{key.name}</p>
                      <Badge variant={key.isActive ? 'default' : 'secondary'}>
                        {key.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(key.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {scopes.map((scope: string) => (
                      <Badge key={scope} variant="outline" className="text-xs">{scope}</Badge>
                    ))}
                  </div>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>Rate Limit: {key.rateLimit}/hr</span>
                    <span>Created: {formatDate(key.createdAt)}</span>
                    <span>Last used: {formatDate(key.lastUsedAt)}</span>
                    {key.expiresAt && <span>Expires: {formatDate(key.expiresAt)}</span>}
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
