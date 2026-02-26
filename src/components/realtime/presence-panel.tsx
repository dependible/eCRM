'use client'

import { useState, useEffect, useCallback } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { User, Loader2, RefreshCw } from 'lucide-react'

interface PresenceIndicatorProps {
  currentPage: string
  entityId?: string
}

export function PresenceIndicator({ currentPage, entityId }: PresenceIndicatorProps) {
  // This is a placeholder - in production, this would show real-time users viewing the same page
  const users: { id: string; name: string; color: string }[] = []

  if (users.length === 0) return null

  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {users.slice(0, 3).map((user) => (
          <div
            key={user.id}
            className="w-8 h-8 rounded-full border-2 border-background flex items-center justify-center text-white text-xs font-medium"
            style={{ backgroundColor: user.color }}
            title={user.name}
          >
            {user.name.split(' ').map(n => n[0]).join('')}
          </div>
        ))}
      </div>
      {users.length > 3 && (
        <span className="text-xs text-muted-foreground">+{users.length - 3} more</span>
      )}
    </div>
  )
}

interface PresenceUser {
  id: string
  userId: string
  page: string
  entityId: string | null
  isOnline: boolean
  lastSeenAt: string
  user?: {
    id: string
    name: string
    email: string
    avatar: string | null
  }
}

interface PresencePanelProps {
  clientId: string
}

const PAGE_LABELS: Record<string, string> = {
  '/': 'Dashboard',
  '/converts': 'Converts',
  '/tasks': 'Tasks',
  '/alerts': 'Alerts',
  '/sequences': 'Sequences',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
}

const generateColor = (name: string): string => {
  const colors = ['#3B82F6', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4']
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

export function PresencePanel({ clientId }: PresencePanelProps) {
  const [users, setUsers] = useState<PresenceUser[]>([])
  const [loading, setLoading] = useState(true)

  const fetchPresence = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/presence?clientId=${clientId}`)
      
      if (response.ok) {
        const data = await response.json()
        setUsers(data.presences || [])
      }
    } catch (error) {
      console.error('Failed to fetch presence:', error)
    } finally {
      setLoading(false)
    }
  }, [clientId])

  useEffect(() => {
    fetchPresence()
    // Refresh every 30 seconds
    const interval = setInterval(fetchPresence, 30000)
    return () => clearInterval(interval)
  }, [fetchPresence])

  const onlineUsers = users.filter(u => u.isOnline)
  const offlineUsers = users.filter(u => !u.isOnline)

  const formatLastSeen = (lastSeenAt: string) => {
    const date = new Date(lastSeenAt)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    return date.toLocaleDateString()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4" />
            Who's Online
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{onlineUsers.length} active</Badge>
            <Button size="sm" variant="ghost" onClick={fetchPresence} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && users.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : onlineUsers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
            No users currently online
          </div>
        ) : (
          <div className="space-y-2">
            {onlineUsers.map((presence) => {
              const name = presence.user?.name || 'Unknown User'
              const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2)
              const color = generateColor(name)
              const pageLabel = PAGE_LABELS[presence.page] || presence.page

              return (
                <div key={presence.id} className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium relative"
                    style={{ backgroundColor: color }}
                  >
                    {initials}
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{name}</p>
                    <p className="text-xs text-muted-foreground truncate">{pageLabel}</p>
                  </div>
                </div>
              )
            })}
            
            {offlineUsers.length > 0 && (
              <>
                <div className="border-t pt-2 mt-2">
                  <p className="text-xs text-muted-foreground mb-2">Recently active</p>
                </div>
                {offlineUsers.slice(0, 3).map((presence) => {
                  const name = presence.user?.name || 'Unknown User'
                  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2)
                  const color = generateColor(name)

                  return (
                    <div key={presence.id} className="flex items-center gap-3 p-2 hover:bg-muted rounded-lg opacity-60">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium grayscale"
                        style={{ backgroundColor: color }}
                      >
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{name}</p>
                        <p className="text-xs text-muted-foreground">
                          Last seen {formatLastSeen(presence.lastSeenAt)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
