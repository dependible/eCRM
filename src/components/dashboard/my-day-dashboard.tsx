'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Sun, Clock, AlertTriangle, CheckCircle2, Star,
  Phone, MessageSquare, User, ChevronRight, Flame,
  Trophy, TrendingUp, Heart, Calendar, Zap,
} from 'lucide-react'

interface PriorityConvert {
  id: string
  firstName: string
  lastName: string
  healthScore: number
  stage: string
  daysSinceContact: number
  assignedWorkerId?: string
  alertCount: number
}

interface TodayTask {
  id: string
  title: string
  priority: string
  dueDate: string
  convertId?: string
  convertName?: string
  status: string
  isOverdue: boolean
}

interface ActiveAlert {
  id: string
  type: string
  severity: string
  convertId: string
  convertName: string
  createdAt: string
}

interface QuickWin {
  id: string
  firstName: string
  lastName: string
  type: 'near_stage' | 'near_milestone' | 'near_class_completion'
  description: string
}

interface TeamActivity {
  id: string
  workerName: string
  action: string
  convertName?: string
  timestamp: string
}

interface DayStats {
  tasksCompleted: number
  tasksTotal: number
  alertsResolved: number
  interactionsToday: number
  streakDays: number
  levelTitle: string
}

function getStageColor(stage: string): string {
  const map: Record<string, string> = {
    new: 'bg-blue-100 text-blue-700',
    in_follow_up: 'bg-yellow-100 text-yellow-700',
    in_classes: 'bg-orange-100 text-orange-700',
    in_department: 'bg-purple-100 text-purple-700',
    in_fellowship: 'bg-green-100 text-green-700',
    established: 'bg-emerald-100 text-emerald-700',
    inactive: 'bg-gray-100 text-gray-500',
    transferred: 'bg-slate-100 text-slate-500',
  }
  return map[stage] ?? 'bg-gray-100 text-gray-600'
}

function getHealthColor(score: number) {
  if (score >= 70) return 'text-green-600'
  if (score >= 40) return 'text-yellow-600'
  return 'text-red-600'
}

function getSeverityColor(severity: string) {
  const map: Record<string, string> = {
    critical: 'bg-red-100 text-red-700 border-red-200',
    high: 'bg-orange-100 text-orange-700 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    low: 'bg-blue-100 text-blue-700 border-blue-200',
  }
  return map[severity] ?? 'bg-gray-100 text-gray-600 border-gray-200'
}

const LEVEL_TITLES = [
  'Servant', 'Helper', 'Shepherd', 'Caretaker', 'Deacon',
  'Elder', 'Minister', 'Apostle', 'Champion', 'Legend',
]

function getLevelTitle(level: number) {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] ?? `Level ${level}`
}

export function MyDayDashboard() {
  const [priorityConverts, setPriorityConverts] = useState<PriorityConvert[]>([])
  const [todayTasks, setTodayTasks] = useState<TodayTask[]>([])
  const [activeAlerts, setActiveAlerts] = useState<ActiveAlert[]>([])
  const [quickWins, setQuickWins] = useState<QuickWin[]>([])
  const [teamActivity, setTeamActivity] = useState<TeamActivity[]>([])
  const [dayStats, setDayStats] = useState<DayStats | null>(null)
  const [greeting, setGreeting] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good morning')
    else if (hour < 17) setGreeting('Good afternoon')
    else setGreeting('Good evening')
    fetchAll()
  }, [])

  async function fetchAll() {
    try {
      const [
        convertsRes, tasksRes, alertsRes, gamRes, activityRes
      ] = await Promise.all([
        fetch('/api/converts?sort=priority&limit=5'),
        fetch('/api/tasks?dueToday=true&sort=priority&limit=20'),
        fetch('/api/alerts?status=active&sort=priority&limit=5'),
        fetch('/api/gamification/stats'),
        fetch('/api/activities?limit=8'),
      ])

      if (convertsRes.ok) {
        const d = await convertsRes.json()
        // Build priority list from converts with low health or long no-contact
        const raw = (d.converts || d || []) as any[]
        const priority = raw
          .map((c: any) => ({
            id: c.id,
            firstName: c.firstName,
            lastName: c.lastName,
            healthScore: c.healthScore ?? 50,
            stage: c.stage,
            daysSinceContact: c.daysSinceLastContact ?? 0,
            assignedWorkerId: c.assignedWorkerId,
            alertCount: c._count?.alerts ?? 0,
          }))
          .sort((a, b) => a.healthScore - b.healthScore)
          .slice(0, 5)
        setPriorityConverts(priority)
      }

      if (tasksRes.ok) {
        const d = await tasksRes.json()
        const tasks = (d.tasks || d || []) as any[]
        const now = new Date()
        setTodayTasks(
          tasks.slice(0, 10).map((t: any) => ({
            id: t.id,
            title: t.title,
            priority: t.priority ?? 'medium',
            dueDate: t.dueDate,
            convertId: t.convertId,
            convertName: t.convert
              ? `${t.convert.firstName} ${t.convert.lastName}`
              : undefined,
            status: t.status,
            isOverdue: t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < now,
          }))
        )
      }

      if (alertsRes.ok) {
        const d = await alertsRes.json()
        const alerts = (d.alerts || d || []) as any[]
        setActiveAlerts(
          alerts.slice(0, 5).map((a: any) => ({
            id: a.id,
            type: a.type,
            severity: a.severity,
            convertId: a.convertId,
            convertName: a.convert
              ? `${a.convert.firstName} ${a.convert.lastName}`
              : 'Unknown',
            createdAt: a.createdAt,
          }))
        )
      }

      if (gamRes.ok) {
        const d = await gamRes.json()
        const s = d.stats
        if (s) {
          setDayStats({
            tasksCompleted: 0,
            tasksTotal: 0,
            alertsResolved: 0,
            interactionsToday: 0,
            streakDays: s.streak?.current ?? 0,
            levelTitle: getLevelTitle(s.level ?? 1),
          })
        }
      }

      if (activityRes.ok) {
        const d = await activityRes.json()
        setTeamActivity(
          ((d.activities || d || []) as any[]).slice(0, 5).map((a: any) => ({
            id: a.id,
            workerName: a.user?.name ?? 'Someone',
            action: a.description ?? a.action ?? 'did something',
            convertName: a.convert
              ? `${a.convert.firstName} ${a.convert.lastName}`
              : undefined,
            timestamp: a.createdAt,
          }))
        )
      }
    } catch (err) {
      console.error('[MyDay] fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const completedTasks = todayTasks.filter(t => t.status === 'completed').length
  const pendingTasks   = todayTasks.filter(t => t.status !== 'completed').length
  const overdueTasks   = todayTasks.filter(t => t.isOverdue).length

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* ── Greeting header ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sun className="h-6 w-6 text-yellow-500" />
            {greeting}!
          </h1>
          <p className="text-muted-foreground mt-0.5">
            {new Date().toLocaleDateString('en-NG', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
            })}
          </p>
        </div>
        {dayStats && (
          <div className="flex items-center gap-3 text-sm">
            {dayStats.streakDays > 0 && (
              <span className="flex items-center gap-1 text-orange-600 font-medium">
                <Flame className="h-4 w-4" />
                {dayStats.streakDays}-day streak
              </span>
            )}
            <Badge variant="outline" className="gap-1">
              <Trophy className="h-3 w-3 text-yellow-500" />
              {dayStats.levelTitle}
            </Badge>
          </div>
        )}
      </div>

      {/* ── Day-at-a-glance stats ─────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: 'Priority Converts',
            value: priorityConverts.length,
            icon: Heart,
            color: 'text-red-500',
            sub: 'need attention',
          },
          {
            label: 'Tasks Today',
            value: pendingTasks,
            icon: CheckCircle2,
            color: 'text-blue-500',
            sub: `${overdueTasks > 0 ? overdueTasks + ' overdue' : 'all on time'}`,
          },
          {
            label: 'Active Alerts',
            value: activeAlerts.length,
            icon: AlertTriangle,
            color: 'text-orange-500',
            sub: activeAlerts.filter(a => a.severity === 'critical').length + ' critical',
          },
          {
            label: 'Tasks Done Today',
            value: completedTasks,
            icon: Star,
            color: 'text-green-500',
            sub: 'completed',
          },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold mt-0.5">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.sub}</p>
              </div>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ── Priority queue ─────────────────────────────────────────── */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-500" />
              Priority Queue
            </CardTitle>
            <CardDescription>Converts needing your attention most</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {priorityConverts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                🎉 All converts are in good standing!
              </p>
            ) : (
              priorityConverts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                        c.healthScore < 40
                          ? 'bg-red-100 text-red-700'
                          : c.healthScore < 70
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {c.healthScore}
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {c.firstName} {c.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {c.daysSinceContact > 0
                          ? `${c.daysSinceContact}d no contact`
                          : 'Contact today'}
                        {c.alertCount > 0 && ` • ${c.alertCount} alert${c.alertCount > 1 ? 's' : ''}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getStageColor(c.stage)}`}>
                      {c.stage.replace(/_/g, ' ')}
                    </span>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-7 w-7">
                        <Phone className="h-3 w-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7">
                        <MessageSquare className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* ── Today's tasks ─────────────────────────────────────────── */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-500" />
              Today's Tasks
            </CardTitle>
            <CardDescription>
              {completedTasks} of {todayTasks.length} completed
            </CardDescription>
          </CardHeader>
          <CardContent>
            {todayTasks.length > 0 && (
              <Progress
                value={(completedTasks / Math.max(todayTasks.length, 1)) * 100}
                className="mb-3 h-1.5"
              />
            )}
            <div className="space-y-1.5">
              {todayTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No tasks due today — well done!
                </p>
              ) : (
                todayTasks.slice(0, 8).map((t) => (
                  <div
                    key={t.id}
                    className={`flex items-start gap-2 p-2.5 rounded-lg ${
                      t.status === 'completed' ? 'opacity-50' : ''
                    } ${t.isOverdue ? 'border border-red-200 bg-red-50/40' : 'hover:bg-muted/40'} transition-colors`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                        t.status === 'completed' ? 'text-green-500' : 'text-muted-foreground'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate ${t.status === 'completed' ? 'line-through' : ''}`}>
                        {t.title}
                      </p>
                      {t.convertName && (
                        <p className="text-xs text-muted-foreground">{t.convertName}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {t.isOverdue && (
                        <span className="text-xs text-red-600 font-medium">OVERDUE</span>
                      )}
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          t.priority === 'critical' || t.priority === 'urgent'
                            ? 'border-red-300 text-red-600'
                            : t.priority === 'high'
                            ? 'border-orange-300 text-orange-600'
                            : ''
                        }`}
                      >
                        {t.priority}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ── Active alerts ─────────────────────────────────────────── */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              Active Alerts
            </CardTitle>
            <CardDescription>Unacknowledged alerts needing action</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {activeAlerts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                🎉 No active alerts!
              </p>
            ) : (
              activeAlerts.map((a) => (
                <div
                  key={a.id}
                  className={`flex items-center justify-between p-2.5 rounded-lg border ${getSeverityColor(a.severity)}`}
                >
                  <div>
                    <p className="text-sm font-medium">{a.convertName}</p>
                    <p className="text-xs opacity-70">
                      {a.type.replace(/_/g, ' ')} •{' '}
                      {new Date(a.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge className="capitalize">{a.severity}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* ── Team activity ─────────────────────────────────────────── */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              Team Activity
            </CardTitle>
            <CardDescription>Recent actions from your team</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {teamActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                No recent team activity.
              </p>
            ) : (
              teamActivity.map((a) => (
                <div key={a.id} className="flex items-start gap-2 py-1.5">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-xs font-semibold text-primary">
                    {a.workerName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs">
                      <span className="font-medium">{a.workerName}</span>{' '}
                      {a.action}
                      {a.convertName && (
                        <span className="text-muted-foreground"> for {a.convertName}</span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(a.timestamp).toLocaleTimeString([], {
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
