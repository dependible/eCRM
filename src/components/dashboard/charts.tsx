'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { STAGE_LABELS } from '@/types'
import type { ConvertStage } from '@prisma/client'

interface HealthDistributionChartProps {
  data: { range: string; count: number; color: string }[]
}

export function HealthDistributionChart({ data }: HealthDistributionChartProps) {
  // Handle undefined or empty data
  const chartData = data || []
  
  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Health Score Distribution</CardTitle>
          <CardDescription>Converts by health category</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No data available
          </div>
        </CardContent>
      </Card>
    )
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Health Score Distribution</CardTitle>
        <CardDescription>Converts by health category</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="count"
                nameKey="range"
                label={({ range, percent }) => `${range.split(' ')[0]}: ${(percent * 100).toFixed(0)}%`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => [`${value} converts`, 'Count']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-4 mt-4">
          {chartData.map((item) => (
            <div key={item.range} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item.color }} 
              />
              <span className="text-sm text-muted-foreground">{item.range}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

interface StageDistributionChartProps {
  data: { stage: string; count: number }[]
}

export function StageDistributionChart({ data }: StageDistributionChartProps) {
  const colors = ['#3B82F6', '#EAB308', '#8B5CF6', '#6366F1', '#14B8A6', '#22C55E', '#6B7280', '#F97316']
  
  // Handle undefined or empty data
  const chartData = data || []
  
  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Retention Funnel</CardTitle>
          <CardDescription>Converts by lifecycle stage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            No data available
          </div>
        </CardContent>
      </Card>
    )
  }
  
  const formattedData = chartData.map((item, index) => ({
    ...item,
    label: STAGE_LABELS[item.stage as ConvertStage] || item.stage,
    color: colors[index % colors.length]
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Retention Funnel</CardTitle>
        <CardDescription>Converts by lifecycle stage</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={formattedData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="count"
                nameKey="label"
              >
                {formattedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => [`${value} converts`, 'Count']}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
