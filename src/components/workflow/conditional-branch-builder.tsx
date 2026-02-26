'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Zap, Plus } from 'lucide-react'

export function ConditionalBranchBuilder() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Conditional Branch Builder
        </CardTitle>
        <CardDescription>Create branching logic for workflows</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <Zap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">No branches configured</p>
          <Button><Plus className="h-4 w-4 mr-2" />Add Branch</Button>
        </div>
      </CardContent>
    </Card>
  )
}
