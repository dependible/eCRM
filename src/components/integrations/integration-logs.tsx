'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Activity, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

interface IntegrationLogsProps {
  clientId: string
}

export function IntegrationLogs({ clientId }: IntegrationLogsProps) {
  const [logs, setLogs] = useState([
    { id: '1', integration: 'Telegram Bot', action: 'Message sent', status: 'success', time: '2 min ago' },
    { id: '2', integration: 'Google Calendar', action: 'Event synced', status: 'success', time: '5 min ago' },
    { id: '3', integration: 'Slack', action: 'Notification failed', status: 'error', time: '10 min ago', message: 'Invalid webhook URL' },
    { id: '4', integration: 'Telegram Bot', action: 'Webhook received', status: 'success', time: '15 min ago' },
  ])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'error': return <XCircle className="h-4 w-4 text-red-500" />
      default: return <AlertCircle className="h-4 w-4 text-yellow-500" />
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Integration Logs
        </CardTitle>
        <CardDescription>Recent integration activity and errors</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <div className="space-y-2">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 p-3 border rounded-lg">
                {getStatusIcon(log.status)}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{log.integration}</p>
                    <span className="text-xs text-muted-foreground">{log.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{log.action}</p>
                  {log.message && (
                    <p className="text-xs text-red-500 mt-1">{log.message}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
