'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Zap } from 'lucide-react'

interface ABTestDashboardProps {
  sequenceId: string
}

export function ABTestDashboard({ sequenceId }: ABTestDashboardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          A/B Testing Dashboard
        </CardTitle>
        <CardDescription>Compare sequence variants and their performance</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <p className="font-medium">Variant A (Control)</p>
              <p className="text-sm text-muted-foreground">Original sequence</p>
            </div>
            <div className="text-right">
              <Badge>50% traffic</Badge>
              <p className="text-sm mt-1">72% completion</p>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <p className="font-medium">Variant B</p>
              <p className="text-sm text-muted-foreground">Modified timing</p>
            </div>
            <div className="text-right">
              <Badge variant="secondary">50% traffic</Badge>
              <p className="text-sm mt-1">68% completion</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
