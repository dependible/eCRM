'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { MessageSquare, CheckCircle } from 'lucide-react'

interface SlackNotificationConfigProps {
  clientId: string
}

export function SlackNotificationConfig({ clientId }: SlackNotificationConfigProps) {
  const [webhookUrl, setWebhookUrl] = useState('')
  const [channel, setChannel] = useState('#notifications')
  const [enabled, setEnabled] = useState(false)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Slack Integration
        </CardTitle>
        <CardDescription>Configure Slack notifications</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Label>Enable Slack Notifications</Label>
            <p className="text-sm text-muted-foreground">Send alerts to Slack channel</p>
          </div>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="webhook">Webhook URL</Label>
          <Input
            id="webhook"
            placeholder="https://hooks.slack.com/services/..."
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="channel">Default Channel</Label>
          <Input
            id="channel"
            placeholder="#notifications"
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
          />
        </div>

        <div className="space-y-4">
          <h4 className="font-medium">Notification Types</h4>
          <div className="space-y-2">
            {['Critical Alerts', 'New Converts', 'Task Assignments', 'Sequence Completions'].map((type) => (
              <div key={type} className="flex items-center justify-between">
                <Label>{type}</Label>
                <Switch defaultChecked />
              </div>
            ))}
          </div>
        </div>

        <Button className="w-full">
          <CheckCircle className="h-4 w-4 mr-2" />
          Save Configuration
        </Button>
      </CardContent>
    </Card>
  )
}
