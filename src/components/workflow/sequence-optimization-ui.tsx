'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Brain, Zap } from 'lucide-react'

interface SequenceOptimizationUIProps {
  sequenceId: string
}

export function SequenceOptimizationUI({ sequenceId }: SequenceOptimizationUIProps) {
  const suggestions = [
    { step: 'Step 2', issue: 'High drop-off rate', suggestion: 'Reduce delay from 48h to 24h' },
    { step: 'Step 4', issue: 'Low engagement', suggestion: 'Add personalization token' },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          Sequence Optimization
        </CardTitle>
        <CardDescription>AI-powered suggestions to improve performance</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {suggestions.map((s, i) => (
            <div key={i} className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline">{s.step}</Badge>
                <Badge variant="secondary">{s.issue}</Badge>
              </div>
              <p className="text-sm">{s.suggestion}</p>
              <Button size="sm" className="mt-2">Apply</Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
