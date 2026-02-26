'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { TrendingUp, TrendingDown, Users, AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon?: React.ReactNode
  trend?: {
    value: number
    label: string
  }
  variant?: 'default' | 'success' | 'warning' | 'danger'
}

export function StatCard({ title, value, description, icon, trend, variant = 'default' }: StatCardProps) {
  const variantStyles = {
    default: 'bg-card',
    success: 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800',
    warning: 'bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800',
    danger: 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800'
  }

  const iconStyles = {
    default: 'bg-primary/10 text-primary',
    success: 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400',
    warning: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400',
    danger: 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400'
  }

  return (
    <Card className={cn('transition-all hover:shadow-md', variantStyles[variant])}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon && (
          <div className={cn('rounded-lg p-2', iconStyles[variant])}>
            {icon}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        )}
        {trend && (
          <div className="flex items-center gap-1 mt-2">
            {trend.value > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
            <span className={cn(
              'text-xs font-medium',
              trend.value > 0 ? 'text-green-500' : 'text-red-500'
            )}>
              {trend.value > 0 ? '+' : ''}{trend.value}%
            </span>
            <span className="text-xs text-muted-foreground">{trend.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface StatCardsProps {
  stats: {
    totalConverts: number
    newThisWeek: number
    retentionRate: number
    atRiskCount: number
    pendingTasks: number
    overdueTasks: number
  }
}

export function StatCards({ stats }: StatCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Converts"
        value={stats.totalConverts}
        description="Active in system"
        icon={<Users className="h-4 w-4" />}
        trend={{ value: 12, label: 'vs last month' }}
      />
      <StatCard
        title="New This Week"
        value={stats.newThisWeek}
        description="First-time visitors"
        icon={<TrendingUp className="h-4 w-4" />}
        variant="success"
      />
      <StatCard
        title="At Risk"
        value={stats.atRiskCount}
        description="Need attention"
        icon={<AlertTriangle className="h-4 w-4" />}
        variant="danger"
      />
      <StatCard
        title="Retention Rate"
        value={`${stats.retentionRate}%`}
        description="Established members"
        icon={<CheckCircle className="h-4 w-4" />}
        variant="success"
      />
    </div>
  )
}
