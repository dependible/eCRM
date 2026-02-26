'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Activity, User, FileText, MessageSquare, Loader2, RefreshCw } from 'lucide-react'

interface Activity {
  id: string
  entityType: string
  entityId: string
  action: string
  description: string
  userId: string | null
  createdAt: string
}

interface ActivityStreamProps {
  clientId: string
}

const getIcon = (entityType: string) => {
  switch (entityType.toLowerCase()) {
    case 'convert': return User
    case 'task': return FileText
    case 'interaction': return MessageSquare
    case 'voicenote': return MessageSquare
    case 'donation': return Activity
    default: return Activity
  }
}

const getActionColor = (action: string) => {
  switch (action) {
    case 'create': return 'bg-green-500'
    case 'update': return 'bg-blue-500'
    case 'delete': return 'bg-red-500'
    case 'view': return 'bg-gray-500'
    default: return 'bg-gray-500'
  }
}

export function ActivityStream({ clientId }: ActivityStreamProps) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`/api/activities?clientId=${clientId}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch activities')
      }
      
      const data = await response.json()
      setActivities(data.activities || [])
    } catch (err) {
      console.error('Failed to fetch activities:', err)
      setError('Failed to load activities')
    } finally {
      setLoading(false)
    }
  }, [clientId])

  useEffect(() => {
    fetchActivities()
  }, [fetchActivities])

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Activity Stream
          </CardTitle>
          <Button size="sm" variant="ghost" onClick={fetchActivities} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
        </div>
        <CardDescription>Real-time activity feed</CardDescription>
      </CardHeader>
      <CardContent>
        {loading && activities.length === 0 ? (
          <div className="flex items-center justify-center h-[300px]">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            <p>{error}</p>
          </div>
        ) : activities.length === 0 ? (
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            <p>No recent activity</p>
          </div>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-3">
              {activities.map((a) => {
                const Icon = getIcon(a.entityType)
                return (
                  <div key={a.id} className="flex items-start gap-3 p-2 hover:bg-muted rounded-lg">
                    <div className="p-2 rounded-lg bg-muted relative">
                      <Icon className="h-4 w-4" />
                      <div className={`absolute -top-1 -right-1 w-2 h-2 rounded-full ${getActionColor(a.action)}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{a.description}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{a.entityType}</Badge>
                        <p className="text-xs text-muted-foreground">{formatTime(a.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  )
}
