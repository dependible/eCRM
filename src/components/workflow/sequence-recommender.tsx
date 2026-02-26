'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sparkles, ArrowRight } from 'lucide-react'

interface SequenceRecommenderProps {
  convertId?: string
}

export function SequenceRecommender({ convertId }: SequenceRecommenderProps) {
  const recommendations = [
    { name: 'New Convert Welcome', match: 92, reason: 'Perfect for onboarding' },
    { name: 'At-Risk Intervention', match: 78, reason: 'Health score declining' },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          Sequence Recommendations
        </CardTitle>
        <CardDescription>AI-suggested sequences based on convert profile</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recommendations.map((r, i) => (
            <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <p className="font-medium">{r.name}</p>
                <p className="text-sm text-muted-foreground">{r.reason}</p>
              </div>
              <div className="text-right">
                <Badge>{r.match}% match</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
