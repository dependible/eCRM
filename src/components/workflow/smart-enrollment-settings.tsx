'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Zap, Plus, ArrowUp, ArrowDown } from 'lucide-react'

interface SmartEnrollmentSettingsProps {
  clientId: string
}

export function SmartEnrollmentSettings({ clientId }: SmartEnrollmentSettingsProps) {
  const rules = [
    { id: '1', name: 'New Convert Welcome', trigger: 'new_convert', priority: 1, enabled: true },
    { id: '2', name: 'At-Risk Intervention', trigger: 'score_drop', priority: 2, enabled: true },
  ]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Smart Enrollment Rules
          </CardTitle>
          <CardDescription>Configure automatic sequence enrollment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {rules.map((rule) => (
              <div key={rule.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="flex flex-col gap-1">
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Badge variant="outline" className="justify-center">#{rule.priority}</Badge>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                  </div>
                  <div>
                    <p className="font-medium">{rule.name}</p>
                    <Badge variant="secondary">{rule.trigger.replace('_', ' ')}</Badge>
                  </div>
                </div>
                <Switch checked={rule.enabled} />
              </div>
            ))}
          </div>
          <Button className="mt-4"><Plus className="h-4 w-4 mr-2" />Add Rule</Button>
        </CardContent>
      </Card>
    </div>
  )
}
