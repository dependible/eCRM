'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { getHealthCategory, HEALTH_COLORS } from '@/types'
import { Activity, TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface HealthScoreGaugeProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

export function HealthScoreGauge({ score, size = 'md', showLabel = true }: HealthScoreGaugeProps) {
  const category = getHealthCategory(score)
  const colors = HEALTH_COLORS[category]
  
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl'
  }

  return (
    <div className="flex flex-col items-center">
      <div className={`relative ${size === 'lg' ? 'w-32 h-32' : size === 'md' ? 'w-24 h-24' : 'w-16 h-16'}`}>
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke="currentColor"
            strokeWidth="10%"
            className="text-muted/20"
          />
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke="currentColor"
            strokeWidth="10%"
            strokeDasharray={`${score * 2.83} 283`}
            strokeLinecap="round"
            className={colors.text.replace('text-', 'text-')}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${sizeClasses[size]} ${colors.text}`}>
            {score}
          </span>
        </div>
      </div>
      {showLabel && (
        <span className={`text-sm font-medium mt-2 ${colors.text} capitalize`}>
          {category === 'atRisk' ? 'At Risk' : category}
        </span>
      )}
    </div>
  )
}

interface HealthFactorsBreakdownProps {
  factors: {
    attendance: number
    communication: number
    classProgress: number
    fellowship: number
    milestones: number
    followUp: number
  }
}

export function HealthFactorsBreakdown({ factors }: HealthFactorsBreakdownProps) {
  const factorLabels: Record<string, { label: string; weight: number }> = {
    attendance: { label: 'Service Attendance', weight: 25 },
    communication: { label: 'Communication Response', weight: 20 },
    classProgress: { label: 'Class Progress', weight: 20 },
    fellowship: { label: 'Fellowship Engagement', weight: 15 },
    milestones: { label: 'Milestone Completion', weight: 10 },
    followUp: { label: 'Follow-Up Recency', weight: 10 }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Health Score Factors</CardTitle>
        <CardDescription>Breakdown by weighted factors</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(factors).map(([key, value]) => {
            const info = factorLabels[key] || { label: key, weight: 0 }
            const category = getHealthCategory(value)
            const colors = HEALTH_COLORS[category]
            
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm">{info.label}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${colors.text}`}>{value}%</span>
                    <span className="text-xs text-muted-foreground">({info.weight}%)</span>
                  </div>
                </div>
                <Progress 
                  value={value} 
                  className="h-2"
                />
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

interface HealthScoreCardProps {
  score: number
  trend?: 'up' | 'down' | 'stable'
  factors?: {
    attendance: number
    communication: number
    classProgress: number
    fellowship: number
    milestones: number
    followUp: number
  }
}

export function HealthScoreCard({ score, trend, factors }: HealthScoreCardProps) {
  const category = getHealthCategory(score)
  const colors = HEALTH_COLORS[category]

  return (
    <Card className={`${colors.light} border-2`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Health Score</CardTitle>
          {trend && (
            <div className="flex items-center gap-1">
              {trend === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
              {trend === 'down' && <TrendingDown className="h-4 w-4 text-red-500" />}
              {trend === 'stable' && <Minus className="h-4 w-4 text-gray-500" />}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <HealthScoreGauge score={score} size="md" showLabel={true} />
          {factors && (
            <div className="flex-1">
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Attendance</span>
                  <p className="font-medium">{factors.attendance}%</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Communication</span>
                  <p className="font-medium">{factors.communication}%</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Class</span>
                  <p className="font-medium">{factors.classProgress}%</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Fellowship</span>
                  <p className="font-medium">{factors.fellowship}%</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Milestones</span>
                  <p className="font-medium">{factors.milestones}%</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Follow-Up</span>
                  <p className="font-medium">{factors.followUp}%</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
