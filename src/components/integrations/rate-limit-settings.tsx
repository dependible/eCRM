'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sliders, Plus, Trash2 } from 'lucide-react'

interface RateLimitSettingsProps {
  clientId: string
}

export function RateLimitSettings({ clientId }: RateLimitSettingsProps) {
  const [limits, setLimits] = useState([
    { id: '1', name: 'Default API', limit: 1000, window: 'hour' },
    { id: '2', name: 'Webhooks', limit: 500, window: 'hour' },
    { id: '3', name: 'Auth endpoints', limit: 10, window: 'minute' },
  ])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Sliders className="h-5 w-5" />
            Rate Limit Settings
          </CardTitle>
          <Button size="sm"><Plus className="h-4 w-4 mr-2" />Add Rule</Button>
        </div>
        <CardDescription>Configure API rate limits</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {limits.map((limit) => (
            <div key={limit.id} className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium">{limit.name}</p>
                <Button size="sm" variant="ghost"><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
              <div className="flex gap-4">
                <div>
                  <Label className="text-xs">Limit</Label>
                  <p className="text-lg font-bold">{limit.limit}</p>
                </div>
                <div>
                  <Label className="text-xs">Window</Label>
                  <p className="text-lg font-bold">per {limit.window}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
