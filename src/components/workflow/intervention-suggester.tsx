'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Lightbulb, Phone, MessageSquare, MapPin } from 'lucide-react'

interface InterventionSuggesterProps {
  alertId: string
}

export function InterventionSuggester({ alertId }: InterventionSuggesterProps) {
  const suggestions = [
    { type: 'call', label: 'Follow-up Call', success: 0.78 },
    { type: 'message', label: 'Check-in Message', success: 0.65 },
    { type: 'visit', label: 'Home Visit', success: 0.82 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5" />
          Intervention Suggestions
        </CardTitle>
        <CardDescription>AI-recommended actions based on similar cases</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {suggestions.map((s, i) => (
            <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                {s.type === 'call' && <Phone className="h-4 w-4" />}
                {s.type === 'message' && <MessageSquare className="h-4 w-4" />}
                {s.type === 'visit' && <MapPin className="h-4 w-4" />}
                <span className="font-medium">{s.label}</span>
              </div>
              <Badge variant={s.success > 0.7 ? 'default' : 'secondary'}>
                {Math.round(s.success * 100)}% success
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
