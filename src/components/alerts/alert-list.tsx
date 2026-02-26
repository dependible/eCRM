'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { AlertTriangle, CheckCircle, Clock, User, Phone, Mail, ArrowRight } from 'lucide-react'
import { SEVERITY_COLORS } from '@/types'
import type { AlertSeverity } from '@prisma/client'
import { formatDistanceToNow } from 'date-fns'

interface Alert {
  id: string
  severity: AlertSeverity
  status: string
  title: string
  message: string
  createdAt: Date | string
  convert?: {
    id: string
    firstName: string
    lastName: string
    healthScore: number
    phone?: string | null
    email?: string | null
  } | null
  user?: {
    id: string
    name: string
  } | null
}

interface AlertListProps {
  alerts: Alert[]
  onAcknowledge?: (id: string) => void
  onResolve?: (id: string) => void
}

export function AlertList({ alerts, onAcknowledge, onResolve }: AlertListProps) {
  // Handle undefined or null alerts
  const alertList = alerts || []
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
  const sortedAlerts = [...alertList].sort((a, b) => 
    severityOrder[a.severity] - severityOrder[b.severity]
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Active Alerts</CardTitle>
            <CardDescription>Requires immediate attention</CardDescription>
          </div>
          <Badge variant="outline" className="text-sm">
            {alertList.length} active
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px]">
          <div className="space-y-3">
            {sortedAlerts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500" />
                <p>No active alerts</p>
              </div>
            ) : (
              sortedAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-lg border ${SEVERITY_COLORS[alert.severity]}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="font-medium">{alert.title}</span>
                      </div>
                      <p className="text-sm opacity-80">{alert.message}</p>
                      
                      {alert.convert && (
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {alert.convert.firstName} {alert.convert.lastName}
                          </span>
                          <span className="flex items-center gap-1">
                            Health: {alert.convert.healthScore}
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 mt-2 text-xs opacity-70">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      {alert.status === 'active' && onAcknowledge && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => onAcknowledge(alert.id)}
                        >
                          Acknowledge
                        </Button>
                      )}
                      {alert.status === 'acknowledged' && onResolve && (
                        <Button 
                          size="sm" 
                          variant="default"
                          onClick={() => onResolve(alert.id)}
                        >
                          Resolve
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

interface AlertSummaryProps {
  summary: { severity: string; count: number }[]
}

export function AlertSummary({ summary }: AlertSummaryProps) {
  // Handle undefined or null summary
  const summaryList = summary || []
  const severityColors: Record<string, string> = {
    critical: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500'
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alert Summary</CardTitle>
        <CardDescription>By severity level</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['critical', 'high', 'medium', 'low'].map((severity) => {
            const item = summaryList.find(s => s.severity === severity) || { severity, count: 0 }
            return (
              <div key={severity} className="p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-3 h-3 rounded-full ${severityColors[severity]}`} />
                  <span className="text-sm font-medium capitalize">{severity}</span>
                </div>
                <p className="text-2xl font-bold">{item.count}</p>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
