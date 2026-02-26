'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Video, Plus, Calendar, Users, Clock } from 'lucide-react'

interface VirtualVisitSchedulerProps {
  clientId: string
}

export function VirtualVisitScheduler({ clientId }: VirtualVisitSchedulerProps) {
  const [visits, setVisits] = useState([
    { id: '1', convert: 'John Doe', date: '2024-01-20', time: '10:00 AM', status: 'scheduled' },
    { id: '2', convert: 'Jane Smith', date: '2024-01-21', time: '2:00 PM', status: 'pending' },
  ])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            Virtual Visits
          </CardTitle>
          <Button size="sm"><Plus className="h-4 w-4 mr-2" />Schedule Visit</Button>
        </div>
        <CardDescription>Schedule and manage video visits</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {visits.map((visit) => (
            <div key={visit.id} className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium">{visit.convert}</p>
                <Badge variant={visit.status === 'scheduled' ? 'default' : 'secondary'}>
                  {visit.status}
                </Badge>
              </div>
              <div className="flex gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {visit.date}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {visit.time}
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <Button size="sm">Join</Button>
                <Button size="sm" variant="outline">Reschedule</Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
