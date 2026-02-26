'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Target,
  Download,
  ArrowUpRight,
  ArrowDownRight,
  Star,
  AlertCircle,
} from 'lucide-react'

interface SourceData {
  id: string
  name: string
  color: string
  totalConverts: number
  retainedConverts: number
  retentionRate: number
  avgHealthScore: number
  avgTimeToEstablished: number
  cost: number
  costPerConvert: number
  costPerRetained: number
  trend: number
}

interface SourceTrend {
  month: string
  [key: string]: string | number
}

export function SourceEffectivenessDashboard() {
  const [timeRange, setTimeRange] = useState('90d')
  const [loading, setLoading] = useState(true)
  const [sources, setSources] = useState<SourceData[]>([])
  const [trendData, setTrendData] = useState<SourceTrend[]>([])
  const [radarData, setRadarData] = useState<any[]>([])

  useEffect(() => {
    setTimeout(() => {
      setSources([
        {
          id: '1',
          name: 'Sunday Service',
          color: '#3B82F6',
          totalConverts: 85,
          retainedConverts: 68,
          retentionRate: 80,
          avgHealthScore: 72,
          avgTimeToEstablished: 45,
          cost: 0,
          costPerConvert: 0,
          costPerRetained: 0,
          trend: 8.5,
        },
        {
          id: '2',
          name: 'Crusade/Outreach',
          color: '#22C55E',
          totalConverts: 62,
          retainedConverts: 38,
          retentionRate: 61,
          avgHealthScore: 58,
          avgTimeToEstablished: 62,
          cost: 500000,
          costPerConvert: 8065,
          costPerRetained: 13158,
          trend: -3.2,
        },
        {
          id: '3',
          name: 'Online/Social Media',
          color: '#8B5CF6',
          totalConverts: 45,
          retainedConverts: 36,
          retentionRate: 80,
          avgHealthScore: 76,
          avgTimeToEstablished: 38,
          cost: 150000,
          costPerConvert: 3333,
          costPerRetained: 4167,
          trend: 15.8,
        },
        {
          id: '4',
          name: 'Referral',
          color: '#F59E0B',
          totalConverts: 38,
          retainedConverts: 34,
          retentionRate: 89,
          avgHealthScore: 82,
          avgTimeToEstablished: 28,
          cost: 0,
          costPerConvert: 0,
          costPerRetained: 0,
          trend: 12.3,
        },
        {
          id: '5',
          name: 'Special Event',
          color: '#EC4899',
          totalConverts: 28,
          retainedConverts: 18,
          retentionRate: 64,
          avgHealthScore: 55,
          avgTimeToEstablished: 55,
          cost: 200000,
          costPerConvert: 7143,
          costPerRetained: 11111,
          trend: -5.4,
        },
      ])

      setTrendData([
        { month: 'Jan', sundayService: 12, crusade: 8, online: 5, referral: 4, special: 3 },
        { month: 'Feb', sundayService: 15, crusade: 10, online: 7, referral: 6, special: 5 },
        { month: 'Mar', sundayService: 18, crusade: 15, online: 10, referral: 8, special: 6 },
        { month: 'Apr', sundayService: 14, crusade: 12, online: 12, referral: 7, special: 4 },
        { month: 'May', sundayService: 16, crusade: 9, online: 15, referral: 9, special: 7 },
        { month: 'Jun', sundayService: 10, crusade: 8, online: 16, referral: 4, special: 3 },
      ])

      setRadarData([
        { metric: 'Retention Rate', sundayService: 80, online: 80, referral: 89, crusade: 61 },
        { metric: 'Health Score', sundayService: 72, online: 76, referral: 82, crusade: 58 },
        { metric: 'Speed to Established', sundayService: 75, online: 85, referral: 95, crusade: 55 },
        { metric: 'Volume', sundayService: 85, online: 45, referral: 38, crusade: 62 },
        { metric: 'Cost Efficiency', sundayService: 100, online: 70, referral: 100, crusade: 40 },
      ])

      setLoading(false)
    }, 500)
  }, [timeRange])

  const totalConverts = sources.reduce((sum, s) => sum + s.totalConverts, 0)
  const totalRetained = sources.reduce((sum, s) => sum + s.retainedConverts, 0)
  const avgRetention = Math.round((totalRetained / totalConverts) * 100)

  const COLORS = sources.map(s => s.color)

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
          <h2 className="text-2xl font-bold">Source Effectiveness</h2>
          <p className="text-muted-foreground">Analyze performance by acquisition channel</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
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
              <span className="text-green-500">+18%</span> from last period
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Retained</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRetained}</div>
            <p className="text-xs text-muted-foreground">
              {avgRetention}% overall retention
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Best Source</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Referral</div>
            <p className="text-xs text-muted-foreground">89% retention rate</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Investment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦850K</div>
            <p className="text-xs text-muted-foreground">
              ₦{Math.round(850000 / totalConverts).toLocaleString()}/convert
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Source Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Convert Distribution by Source</CardTitle>
            <CardDescription>Breakdown of acquisition channels</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sources}
                    dataKey="totalConverts"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {sources.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Source Comparison Radar */}
        <Card>
          <CardHeader>
            <CardTitle>Source Performance Comparison</CardTitle>
            <CardDescription>Multi-metric comparison across sources</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar name="Sunday Service" dataKey="sundayService" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.5} />
                  <Radar name="Online" dataKey="online" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.5} />
                  <Radar name="Referral" dataKey="referral" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.5} />
                  <Radar name="Crusade" dataKey="crusade" stroke="#22C55E" fill="#22C55E" fillOpacity={0.5} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Source Performance Over Time</CardTitle>
          <CardDescription>Monthly converts by source</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="sundayService" name="Sunday Service" stroke="#3B82F6" strokeWidth={2} />
                <Line type="monotone" dataKey="crusade" name="Crusade" stroke="#22C55E" strokeWidth={2} />
                <Line type="monotone" dataKey="online" name="Online" stroke="#8B5CF6" strokeWidth={2} />
                <Line type="monotone" dataKey="referral" name="Referral" stroke="#F59E0B" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Table */}
      <Card>
        <CardHeader>
          <CardTitle>Source Performance Details</CardTitle>
          <CardDescription>Comprehensive metrics by acquisition channel</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source</TableHead>
                <TableHead className="text-right">Converts</TableHead>
                <TableHead className="text-right">Retained</TableHead>
                <TableHead className="text-right">Retention %</TableHead>
                <TableHead className="text-right">Avg Health</TableHead>
                <TableHead className="text-right">Days to Established</TableHead>
                <TableHead className="text-right">Cost/Retained</TableHead>
                <TableHead className="text-right">Trend</TableHead>
                <TableHead className="text-right">ROI Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sources.map((source) => {
                const roiScore = Math.round(
                  (source.retentionRate * 0.3 + 
                   source.avgHealthScore * 0.3 + 
                   (100 - Math.min(source.avgTimeToEstablished, 100)) * 0.2 +
                   (source.costPerRetained === 0 ? 100 : Math.max(0, 100 - source.costPerRetained / 200)) * 0.2)
                )
                
                return (
                  <TableRow key={source.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: source.color }}
                        />
                        <span className="font-medium">{source.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{source.totalConverts}</TableCell>
                    <TableCell className="text-right">{source.retainedConverts}</TableCell>
                    <TableCell className="text-right">
                      <span className={source.retentionRate >= 75 ? 'text-green-500' : source.retentionRate >= 60 ? 'text-yellow-500' : 'text-red-500'}>
                        {source.retentionRate}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={source.avgHealthScore >= 70 ? 'default' : source.avgHealthScore >= 50 ? 'secondary' : 'destructive'}>
                        {source.avgHealthScore}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{source.avgTimeToEstablished} days</TableCell>
                    <TableCell className="text-right">
                      {source.costPerRetained > 0 ? `₦${source.costPerRetained.toLocaleString()}` : 'Free'}
                    </TableCell>
                    <TableCell className="text-right">
                      {source.trend > 0 ? (
                        <span className="text-green-500 flex items-center justify-end gap-1">
                          <TrendingUp className="h-4 w-4" />
                          +{source.trend}%
                        </span>
                      ) : (
                        <span className="text-red-500 flex items-center justify-end gap-1">
                          <TrendingDown className="h-4 w-4" />
                          {source.trend}%
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Progress value={roiScore} className="w-16 h-2" />
                        <span className="font-medium">{roiScore}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <Target className="h-5 w-5 text-blue-500 mt-0.5" />
            <div>
              <p className="font-medium text-blue-800 dark:text-blue-200">
                Resource Allocation Recommendation
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                Based on ROI analysis, consider reallocating 30% of your crusade budget to online/social media 
                campaigns. Online sources show 80% retention with significantly lower cost per retained convert 
                (₦4,167 vs ₦13,158). Additionally, invest in a referral incentive program to capitalize on 
                the highest-performing source (89% retention).
              </p>
              <div className="flex gap-2 mt-3">
                <Button size="sm">View Detailed Analysis</Button>
                <Button size="sm" variant="outline">Create Action Plan</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
