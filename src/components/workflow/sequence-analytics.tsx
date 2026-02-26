'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp } from 'lucide-react'

interface SequenceAnalyticsDashboardProps {
  sequenceId: string
}

export function SequenceAnalyticsDashboard({ sequenceId }: SequenceAnalyticsDashboardProps) {
  const data = [
    { name: 'Mon', enrollments: 12, completions: 8 },
    { name: 'Tue', enrollments: 15, completions: 10 },
    { name: 'Wed', enrollments: 8, completions: 6 },
    { name: 'Thu', enrollments: 20, completions: 15 },
    { name: 'Fri', enrollments: 18, completions: 12 },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Sequence Analytics
        </CardTitle>
        <CardDescription>Performance metrics for sequences</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="enrollments" name="Enrollments" fill="#3B82F6" />
              <Bar dataKey="completions" name="Completions" fill="#22C55E" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
