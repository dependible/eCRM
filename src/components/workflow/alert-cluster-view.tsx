'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Layers, AlertTriangle } from 'lucide-react'

interface AlertClusterViewProps {
  clientId: string
}

export function AlertClusterView({ clientId }: AlertClusterViewProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="h-5 w-5" />
          Alert Clusters
        </CardTitle>
        <CardDescription>Grouped alerts showing related patterns</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium">Health Score Drop Pattern</p>
              <Badge variant="destructive">5 alerts</Badge>
            </div>
            <p className="text-sm text-muted-foreground">Multiple converts showing sudden health decline</p>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium">Stage Transition Issues</p>
              <Badge variant="default">3 alerts</Badge>
            </div>
            <p className="text-sm text-muted-foreground">Converts stuck in same stage</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
