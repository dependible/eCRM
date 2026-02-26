'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { 
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  User
} from 'lucide-react'

interface Task {
  id: string
  title: string
  status: string
  priority: string
  dueDate?: string | null
  convert?: {
    id: string
    firstName: string
    lastName: string
  } | null
  taskType?: {
    id: string
    name: string
    color: string
  } | null
}

interface TaskCalendarProps {
  onTaskSelect: (task: Task) => void
}

export function TaskCalendar({ onTaskSelect }: TaskCalendarProps) {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTasks, setSelectedTasks] = useState<Task[]>([])

  useEffect(() => {
    fetchTasks()
  }, [])

  useEffect(() => {
    if (selectedDate) {
      const dateStr = selectedDate.toISOString().split('T')[0]
      setSelectedTasks(tasks.filter(t => t.dueDate?.startsWith(dateStr)))
    }
  }, [selectedDate, tasks])

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks')
      const data = await res.json()
      setTasks(data.tasks || [])
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const days: (Date | null)[] = []
    
    // Add empty slots for days before the first day of the month
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null)
    }
    
    // Add all days of the month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i))
    }
    
    return days
  }

  const getTasksForDay = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    return tasks.filter(t => t.dueDate?.startsWith(dateStr))
  }

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'bg-gray-200 text-gray-800',
      medium: 'bg-blue-200 text-blue-800',
      high: 'bg-orange-200 text-orange-800',
      urgent: 'bg-red-200 text-red-800'
    }
    return colors[priority] || 'bg-gray-200'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-3 w-3 text-green-500" />
      case 'in_progress': return <Clock className="h-3 w-3 text-blue-500" />
      default: return <AlertCircle className="h-3 w-3 text-gray-400" />
    }
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December']
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
  }

  const days = getDaysInMonth(currentDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <CalendarIcon className="h-6 w-6" />
            Task Calendar
          </h2>
          <p className="text-muted-foreground">View and manage tasks by date</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={previousMonth}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={() => setCurrentDate(new Date())}>
                  Today
                </Button>
                <Button variant="outline" size="icon" onClick={nextMonth}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Day headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {dayNames.map((day) => (
                <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, index) => {
                if (!day) {
                  return <div key={`empty-${index}`} className="h-24" />
                }

                const dayTasks = getTasksForDay(day)
                const isToday = day.getTime() === today.getTime()
                const isSelected = selectedDate?.getTime() === day.getTime()

                return (
                  <div
                    key={day.toISOString()}
                    className={`h-24 border rounded-lg p-1 cursor-pointer transition-colors ${
                      isToday ? 'border-primary border-2' : ''
                    } ${isSelected ? 'bg-primary/5' : 'hover:bg-muted/50'}`}
                    onClick={() => setSelectedDate(day)}
                  >
                    <div className={`text-sm mb-1 ${isToday ? 'font-bold text-primary' : ''}`}>
                      {day.getDate()}
                    </div>
                    <div className="space-y-0.5 overflow-hidden">
                      {dayTasks.slice(0, 3).map((task) => (
                        <div
                          key={task.id}
                          className={`text-xs px-1 py-0.5 rounded truncate flex items-center gap-1 ${getPriorityColor(task.priority)}`}
                          onClick={(e) => { e.stopPropagation(); onTaskSelect(task); }}
                        >
                          {getStatusIcon(task.status)}
                          <span className="truncate">{task.title}</span>
                        </div>
                      ))}
                      {dayTasks.length > 3 && (
                        <div className="text-xs text-muted-foreground text-center">
                          +{dayTasks.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Selected Day Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedDate ? selectedDate.toLocaleDateString() : 'Select a date'}
            </CardTitle>
            <CardDescription>
              {selectedTasks.length} tasks scheduled
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {selectedTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-2 rounded border cursor-pointer hover:bg-muted/50"
                  onClick={() => onTaskSelect(task)}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">{task.title}</p>
                    {getStatusIcon(task.status)}
                  </div>
                  {task.convert && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <User className="h-3 w-3" />
                      {task.convert.firstName} {task.convert.lastName}
                    </p>
                  )}
                  {task.dueDate && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Clock className="h-3 w-3" />
                      {new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>
              ))}
              {selectedTasks.length === 0 && selectedDate && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No tasks scheduled for this day
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
