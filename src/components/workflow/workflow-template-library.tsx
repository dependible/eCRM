'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText, Plus, Download } from 'lucide-react'

interface WorkflowTemplateLibraryProps {
  clientId: string
}

export function WorkflowTemplateLibrary({ clientId }: WorkflowTemplateLibraryProps) {
  const templates = [
    { id: '1', name: 'New Convert Onboarding', category: 'onboarding', uses: 45 },
    { id: '2', name: 'Baptism Preparation', category: 'milestone', uses: 23 },
    { id: '3', name: 'Follow-up Sequence', category: 'retention', uses: 67 },
  ]

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Workflow Templates
          </CardTitle>
          <Button size="sm"><Plus className="h-4 w-4 mr-2" />Create</Button>
        </div>
        <CardDescription>Pre-built workflows ready to deploy</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {templates.map((t) => (
            <div key={t.id} className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">{t.name}</p>
                <Badge variant="outline">{t.category}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{t.uses} uses</span>
                <Button size="sm" variant="outline"><Download className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
