'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Checkbox } from '@/components/ui/checkbox'
import { CalendarIcon, Clock, User, CheckCircle2, AlertCircle } from 'lucide-react'
import { format, formatDistanceToNow, isPast } from 'date-fns'
import type { TaskStatus, TaskPriority } from '@prisma/client'

interface Task {
  id: string
  title: string
  description?: string | null
  status: TaskStatus | string
  priority: TaskPriority | string
  dueDate?: Date | string | null
  completedAt?: Date | string | null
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
  createdAt: Date | string
}

interface TaskListProps {
  tasks: Task[]
  onComplete?: (id: string) => void
}

const priorityColors: Record<TaskPriority, string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  urgent: 'bg-red-100 text-red-800'
}

export function TaskList({ tasks, onComplete }: TaskListProps) {
  const pendingTasks = tasks.filter(t => t.status === 'pending')
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress')
  const completedTasks = tasks.filter(t => t.status === 'completed')

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Tasks</CardTitle>
            <CardDescription>
              {pendingTasks.length} pending, {inProgressTasks.length} in progress
            </CardDescription>
          </div>
          <Button>
            Add Task
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px]">
          <div className="space-y-4">
            {/* Pending Tasks */}
            {pendingTasks.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                  Pending ({pendingTasks.length})
                </h4>
                <div className="space-y-2">
                  {pendingTasks.map(task => (
                    <TaskItem key={task.id} task={task} onComplete={onComplete} />
                  ))}
                </div>
              </div>
            )}

            {/* In Progress Tasks */}
            {inProgressTasks.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-500" />
                  In Progress ({inProgressTasks.length})
                </h4>
                <div className="space-y-2">
                  {inProgressTasks.map(task => (
                    <TaskItem key={task.id} task={task} onComplete={onComplete} />
                  ))}
                </div>
              </div>
            )}

            {/* Completed Tasks */}
            {completedTasks.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  Completed ({completedTasks.length})
                </h4>
                <div className="space-y-2 opacity-60">
                  {completedTasks.slice(0, 5).map(task => (
                    <TaskItem key={task.id} task={task} onComplete={onComplete} />
                  ))}
                </div>
              </div>
            )}

            {tasks.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-green-500" />
                <p>No tasks</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

function TaskItem({ task, onComplete }: { task: Task; onComplete?: (id: string) => void }) {
  const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'completed'

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg border ${isOverdue ? 'border-red-200 bg-red-50 dark:bg-red-950/20' : ''}`}>
      <Checkbox 
        checked={task.status === 'completed'}
        onCheckedChange={() => task.status !== 'completed' && onComplete?.(task.id)}
        className="mt-1"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={`font-medium text-sm ${task.status === 'completed' ? 'line-through' : ''}`}>
            {task.title}
          </p>
          <Badge className={`text-xs ${priorityColors[task.priority]}`}>
            {task.priority}
          </Badge>
        </div>
        
        {task.convert && (
          <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
            <User className="h-3 w-3" />
            {task.convert.firstName} {task.convert.lastName}
          </div>
        )}

        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
          {task.taskType && (
            <Badge 
              variant="outline" 
              className="text-xs"
              style={{ borderColor: task.taskType.color }}
            >
              {task.taskType.name}
            </Badge>
          )}
          {task.dueDate && (
            <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-600' : ''}`}>
              <CalendarIcon className="h-3 w-3" />
              {format(new Date(task.dueDate), 'MMM d')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
