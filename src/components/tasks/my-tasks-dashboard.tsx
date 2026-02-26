'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle,
  Calendar,
  TrendingUp,
  Flame
} from 'lucide-react'

interface Task {
  id: string
  title: string
  description?: string | null
  status: string
  priority: string
  dueDate?: string | null
  convert?: {
    id: string
    firstName: string
    lastName: string
    healthScore: number
  } | null
  taskType?: {
    id: string
    name: string
    color: string
  } | null
}

interface TaskStats {
  total: number
  completed: number
  overdue: number
  today: number
  streak: number
}

export function MyTasksDashboard() {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<TaskStats>({
    total: 0,
    completed: 0,
    overdue: 0,
    today: 0,
    streak: 0
  })

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks')
      const data = await res.json()
      const allTasks = data.tasks || []
      setTasks(allTasks)
      
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const todayStr = today.toISOString().split('T')[0]
      const overdueTasks = allTasks.filter((t: Task) => 
        t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < today
      )
      const todayTasks = allTasks.filter((t: Task) => 
        t.dueDate?.startsWith(todayStr)
      )
      
      setStats({
        total: allTasks.length,
        completed: allTasks.filter((t: Task) => t.status === 'completed').length,
        overdue: overdueTasks.length,
        today: todayTasks.filter((t: Task) => t.status !== 'completed').length,
        streak: 5 // This would come from gamification system
      })
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickComplete = async (taskId: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' })
      })
      
      if (res.ok) {
        toast({ title: 'Success', description: 'Task completed!' })
        fetchTasks()
      }
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to complete task', variant: 'destructive' })
    }
  }

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'bg-gray-500',
      medium: 'bg-blue-500',
      high: 'bg-orange-500',
      urgent: 'bg-red-500'
    }
    return colors[priority] || 'bg-gray-500'
  }

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }

  const todayTasks = tasks.filter(t => {
    const today = new Date().toISOString().split('T')[0]
    return t.dueDate?.startsWith(today) && t.status !== 'completed'
  })

  const overdueTasks = tasks.filter(t => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < today
  })

  const upcomingTasks = tasks.filter(t => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const weekFromNow = new Date(today)
    weekFromNow.setDate(weekFromNow.getDate() + 7)
    return t.status !== 'completed' && t.dueDate && 
           new Date(t.dueDate) >= today && 
           new Date(t.dueDate) <= weekFromNow
  }).filter(t => !todayTasks.includes(t))

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">My Dashboard</h2>
          <p className="text-muted-foreground">Your task overview for today</p>
        </div>
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-orange-500" />
          <span className="font-bold">{stats.streak} day streak!</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today's Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.today}</p>
            <Progress value={stats.today > 0 ? (todayTasks.filter(t => t.status === 'completed').length / stats.today) * 100 : 0} className="mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overdue</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{stats.overdue}</p>
            {stats.overdue > 0 && (
              <p className="text-xs text-muted-foreground mt-1">Needs attention</p>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{completionRate}%</p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <TrendingUp className="h-3 w-3" />
              {stats.completed} of {stats.total} tasks
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{upcomingTasks.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Upcoming tasks</p>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Tasks Alert */}
      {overdueTasks.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-5 w-5" />
              Overdue Tasks ({overdueTasks.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overdueTasks.slice(0, 3).map((task) => (
                <div key={task.id} className="flex items-center justify-between p-2 bg-white rounded border">
                  <div>
                    <p className="font-medium">{task.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                    <Button size="sm" onClick={() => handleQuickComplete(task.id)}>
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {overdueTasks.length > 3 && (
                <p className="text-sm text-red-600 text-center">+ {overdueTasks.length - 3} more overdue</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Today's Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Tasks
          </CardTitle>
          <CardDescription>
            {todayTasks.length} tasks remaining for today
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {todayTasks.length > 0 ? (
              todayTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                    <div>
                      <p className="font-medium">{task.title}</p>
                      {task.convert && (
                        <p className="text-sm text-muted-foreground">
                          {task.convert.firstName} {task.convert.lastName}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{task.taskType?.name || 'Task'}</Badge>
                    <Button size="sm" onClick={() => handleQuickComplete(task.id)}>
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Done
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                <p className="text-muted-foreground">All caught up for today!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Upcoming This Week
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {upcomingTasks.slice(0, 5).map((task) => (
              <div key={task.id} className="flex items-center justify-between p-2 rounded border">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                  <div>
                    <p className="font-medium text-sm">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {task.taskType?.name || 'Task'}
                </Badge>
              </div>
            ))}
            {upcomingTasks.length === 0 && (
              <p className="text-center text-muted-foreground py-4">No upcoming tasks this week</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
