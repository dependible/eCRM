'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Bell } from 'lucide-react'

interface AlertFatigueSettingsProps {
  clientId: string
  userId: string
}

export function AlertFatigueSettings({ clientId, userId }: AlertFatigueSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Alert Fatigue Prevention
        </CardTitle>
        <CardDescription>Configure smart alert grouping and quiet hours</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Label>Group Similar Alerts</Label>
            <p className="text-sm text-muted-foreground">Combine duplicate alerts into clusters</p>
          </div>
          <Switch defaultChecked />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <Label>Smart Prioritization</Label>
            <p className="text-sm text-muted-foreground">Auto-prioritize based on severity</p>
          </div>
          <Switch defaultChecked />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <Label>Quiet Hours</Label>
            <p className="text-sm text-muted-foreground">Suppress non-critical alerts overnight</p>
          </div>
          <Switch />
        </div>
      </CardContent>
    </Card>
  )
}
