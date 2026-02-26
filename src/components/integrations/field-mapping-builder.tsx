'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, Plus, Trash2 } from 'lucide-react'

interface FieldMappingBuilderProps {
  integrationId: string
  sourceFields: string[]
  targetFields: string[]
}

export function FieldMappingBuilder({ integrationId, sourceFields, targetFields }: FieldMappingBuilderProps) {
  const [mappings, setMappings] = useState([
    { source: 'first_name', target: 'firstName' },
    { source: 'last_name', target: 'lastName' },
    { source: 'email', target: 'email' },
    { source: 'phone', target: 'phone' },
  ])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            Field Mapping
          </CardTitle>
          <Button size="sm"><Plus className="h-4 w-4 mr-2" />Add Mapping</Button>
        </div>
        <CardDescription>Map external fields to internal fields</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mappings.map((m, i) => (
            <div key={i} className="flex items-center gap-4 p-3 border rounded-lg">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Source</p>
                <code className="text-sm bg-muted px-2 py-1 rounded">{m.source}</code>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Target</p>
                <code className="text-sm bg-muted px-2 py-1 rounded">{m.target}</code>
              </div>
              <Button size="sm" variant="ghost"><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
