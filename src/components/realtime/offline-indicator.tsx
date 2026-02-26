'use client'

import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Wifi, WifiOff } from 'lucide-react'

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (isOnline) return null

  return (
    <div className="fixed bottom-4 left-4 bg-yellow-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
      <WifiOff className="h-4 w-4" />
      <span className="text-sm font-medium">You're offline</span>
    </div>
  )
}

export function OfflineQueueViewer() {
  const [queue, setQueue] = useState<any[]>([])

  return (
    <div className="p-4 border rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-medium">Offline Queue</h4>
        <Badge variant="secondary">{queue.length} pending</Badge>
      </div>
      {queue.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No pending actions
        </p>
      ) : (
        <div className="space-y-2">
          {queue.map((item, i) => (
            <div key={i} className="text-sm p-2 bg-muted rounded">
              {item.action} - {item.status}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
