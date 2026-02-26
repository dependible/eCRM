'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { formatDistanceToNow } from 'date-fns'
import { Phone, Mail, MessageSquare, MapPin, UserPlus } from 'lucide-react'

interface Activity {
  id: string
  type: string
  message: string
  createdAt: Date | string
}

interface RecentActivityProps {
  activities: Activity[]
}

const activityIcons: Record<string, React.ReactNode> = {
  sms: <MessageSquare className="h-4 w-4" />,
  whatsapp: <MessageSquare className="h-4 w-4" />,
  call: <Phone className="h-4 w-4" />,
  email: <Mail className="h-4 w-4" />,
  visit: <MapPin className="h-4 w-4" />,
  default: <UserPlus className="h-4 w-4" />
}

export function RecentActivity({ activities }: RecentActivityProps) {
  // Handle undefined or null activities
  const activityList = activities || []
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest interactions and updates</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <div className="space-y-4">
            {activityList.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No recent activity</p>
            ) : (
              activityList.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    {activityIcons[activity.type] || activityIcons.default}
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm">{activity.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {activity.type}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

interface WorkerStatsProps {
  workers: {
    id: string
    name: string
    avatar?: string | null
    assignedConverts: number
    completedTasks: number
    pendingTasks: number
  }[]
}

export function WorkerStats({ workers }: WorkerStatsProps) {
  // Handle undefined or null workers
  const workerList = workers || []
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Worker Performance</CardTitle>
        <CardDescription>Team productivity overview</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {workerList.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No worker data available</p>
          ) : (
            workerList.map((worker) => (
              <div key={worker.id} className="flex items-center gap-4 p-3 rounded-lg border">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {worker.avatar || worker.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{worker.name}</p>
                  <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                    <span>{worker.assignedConverts} converts</span>
                    <span>{worker.completedTasks} completed</span>
                    <span>{worker.pendingTasks} pending</span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-lg font-bold text-green-600">
                    {worker.completedTasks}
                  </span>
                  <span className="text-xs text-muted-foreground">tasks done</span>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
