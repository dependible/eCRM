'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  LabelList,
  Cell,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Treemap,
} from 'recharts'
import {
  ArrowDownRight,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  Target,
  AlertTriangle,
  Download,
  Filter,
  Calendar,
  ChevronRight,
} from 'lucide-react'

interface StageData {
  stage: string
  count: number
  percentage: number
  avgTimeInStage: number
  dropOffRate: number
  color: string
}

interface FunnelStep {
  name: string
  value: number
  fill: string
}

interface TimeInStage {
  stage: string
  avgDays: number
  medianDays: number
  targetDays: number
}

export function RetentionFunnelDashboard() {
  const [timeRange, setTimeRange] = useState('30d')
  const [loading, setLoading] = useState(true)
  const [funnelData, setFunnelData] = useState<FunnelStep[]>([])
  const [stageData, setStageData] = useState<StageData[]>([])
  const [timeInStage, setTimeInStage] = useState<TimeInStage[]>([])
  const [transitionData, setTransitionData] = useState<any[]>([])

  useEffect(() => {
    // Simulate data loading
    setTimeout(() => {
      setFunnelData([
        { name: 'New', value: 245, fill: '#3B82F6' },
        { name: 'In Follow-Up', value: 198, fill: '#8B5CF6' },
        { name: 'In Classes', value: 156, fill: '#EC4899' },
        { name: 'In Department', value: 124, fill: '#F59E0B' },
        { name: 'In Fellowship', value: 108, fill: '#10B981' },
        { name: 'Established', value: 92, fill: '#22C55E' },
      ])

      setStageData([
        { stage: 'New', count: 47, percentage: 19.2, avgTimeInStage: 7, dropOffRate: 0, color: '#3B82F6' },
        { stage: 'In Follow-Up', count: 42, percentage: 17.1, avgTimeInStage: 14, dropOffRate: 10.6, color: '#8B5CF6' },
        { stage: 'In Classes', count: 32, percentage: 13.1, avgTimeInStage: 21, dropOffRate: 21.4, color: '#EC4899' },
        { stage: 'In Department', count: 16, percentage: 6.5, avgTimeInStage: 30, dropOffRate: 20.5, color: '#F59E0B' },
        { stage: 'In Fellowship', count: 16, percentage: 6.5, avgTimeInStage: 45, dropOffRate: 13.0, color: '#10B981' },
        { stage: 'Established', count: 0, percentage: 0, avgTimeInStage: 0, dropOffRate: 14.8, color: '#22C55E' },
      ])

      setTimeInStage([
        { stage: 'New → Follow-Up', avgDays: 5.2, medianDays: 4, targetDays: 3 },
        { stage: 'Follow-Up → Classes', avgDays: 12.8, medianDays: 10, targetDays: 7 },
        { stage: 'Classes → Department', avgDays: 28.5, medianDays: 25, targetDays: 21 },
        { stage: 'Department → Fellowship', avgDays: 18.3, medianDays: 14, targetDays: 14 },
        { stage: 'Fellowship → Established', avgDays: 42.1, medianDays: 35, targetDays: 30 },
      ])

      setTransitionData([
        { month: 'Jan', new: 32, progressed: 18, dropped: 8 },
        { month: 'Feb', new: 28, progressed: 22, dropped: 5 },
        { month: 'Mar', new: 45, progressed: 28, dropped: 12 },
        { month: 'Apr', new: 38, progressed: 25, dropped: 9 },
        { month: 'May', new: 52, progressed: 35, dropped: 11 },
        { month: 'Jun', new: 50, progressed: 38, dropped: 7 },
      ])

      setLoading(false)
    }, 500)
  }, [timeRange])

  const totalConverts = funnelData.reduce((sum, s) => sum + s.value, 0)
  const overallRetention = funnelData.length > 0 
    ? Math.round((funnelData[funnelData.length - 1].value / funnelData[0].value) * 100)
    : 0
  const avgDropOff = stageData.reduce((sum, s) => sum + s.dropOffRate, 0) / stageData.length

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Retention Funnel</h2>
          <p className="text-muted-foreground">Track convert progression through lifecycle stages</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Converts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalConverts}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <ArrowUpRight className="h-3 w-3 text-green-500" />
              <span className="text-green-500">+12%</span> from last period
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overall Retention</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallRetention}%</div>
            <Progress value={overallRetention} className="h-2 mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Drop-off Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgDropOff.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <ArrowDownRight className="h-3 w-3 text-green-500" />
              <span className="text-green-500">-2.3%</span> improved
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">At Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">23</div>
            <p className="text-xs text-muted-foreground">Need immediate attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Funnel Visualization */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Stage Distribution</CardTitle>
            <CardDescription>Converts by lifecycle stage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <FunnelChart>
                  <Tooltip />
                  <Funnel
                    dataKey="value"
                    data={funnelData}
                    isAnimationActive
                  >
                    <LabelList
                      position="right"
                      fill="#000"
                      stroke="none"
                      dataKey="name"
                    />
                    {funnelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Funnel>
                </FunnelChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Drop-off Analysis</CardTitle>
            <CardDescription>Conversion rate between stages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageData.filter(s => s.dropOffRate > 0)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 30]} tickFormatter={(v) => `${v}%`} />
                  <YAxis dataKey="stage" type="category" width={100} />
                  <Tooltip formatter={(value: number) => [`${value.toFixed(1)}%`, 'Drop-off Rate']} />
                  <Bar dataKey="dropOffRate" fill="#EF4444" radius={[0, 4, 4, 0]}>
                    {stageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.dropOffRate > 20 ? '#EF4444' : '#F59E0B'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Time in Stage Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Time in Stage Analysis</CardTitle>
          <CardDescription>Average time taken to progress between stages</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeInStage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="stage" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgDays" name="Average Days" fill="#3B82F6" />
                <Bar dataKey="targetDays" name="Target Days" fill="#22C55E" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 grid gap-4 md:grid-cols-5">
            {timeInStage.map((stage, i) => (
              <div key={i} className="text-center p-3 border rounded-lg">
                <p className="text-sm font-medium">{stage.stage}</p>
                <p className="text-lg font-bold mt-1">{stage.avgDays} days</p>
                <p className="text-xs text-muted-foreground">
                  Target: {stage.targetDays} days
                </p>
                {stage.avgDays > stage.targetDays ? (
                  <Badge variant="destructive" className="mt-1">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Over target
                  </Badge>
                ) : (
                  <Badge className="mt-1 bg-green-500">
                    <TrendingDown className="h-3 w-3 mr-1" />
                    On track
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Transition Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Transition Trends</CardTitle>
          <CardDescription>New converts, progressions, and drop-offs over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={transitionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="new" name="New Converts" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                <Area type="monotone" dataKey="progressed" name="Progressed" stackId="2" stroke="#22C55E" fill="#22C55E" fillOpacity={0.6} />
                <Area type="monotone" dataKey="dropped" name="Dropped Off" stackId="3" stroke="#EF4444" fill="#EF4444" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Stage Details Table */}
      <Card>
        <CardHeader>
          <CardTitle>Stage Details</CardTitle>
          <CardDescription>Detailed breakdown by stage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stageData.map((stage, index) => (
              <div key={stage.stage} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-3 h-12 rounded"
                    style={{ backgroundColor: stage.color }}
                  />
                  <div>
                    <p className="font-medium">{stage.stage}</p>
                    <p className="text-sm text-muted-foreground">
                      {stage.count} converts ({stage.percentage}%)
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Avg Time</p>
                    <p className="font-medium">{stage.avgTimeInStage} days</p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Drop-off</p>
                    <p className={`font-medium ${stage.dropOffRate > 20 ? 'text-red-500' : ''}`}>
                      {stage.dropOffRate > 0 ? `${stage.dropOffRate.toFixed(1)}%` : '-'}
                    </p>
                  </div>
                  
                  <Button variant="ghost" size="sm">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bottleneck Alert */}
      <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
            <div>
              <p className="font-medium text-yellow-800 dark:text-yellow-200">
                Bottleneck Detected
              </p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                The transition from &quot;In Follow-Up&quot; to &quot;In Classes&quot; has the highest drop-off rate at 21.4%. 
                Consider implementing automated class enrollment invitations within 48 hours of first contact.
              </p>
              <Button size="sm" variant="outline" className="mt-3">
                View Recommendations
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
