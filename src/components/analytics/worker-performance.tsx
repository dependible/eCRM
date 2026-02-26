'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
} from 'recharts'
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  Target,
  Award,
  Search,
  Star,
  MessageSquare,
  Phone,
  Calendar,
  Heart,
  ChevronUp,
  ChevronDown,
  Download,
  Filter,
} from 'lucide-react'

interface WorkerData {
  id: string
  name: string
  email: string
  avatar?: string
  department: string
  zone: string
  assignedConverts: number
  completedTasks: number
  pendingTasks: number
  avgResponseTime: number
  retentionRate: number
  avgHealthDelta: number
  points: number
  rank: number
  trend: 'up' | 'down' | 'stable'
  badges: string[]
  metrics: {
    calls: number
    visits: number
    messages: number
    stagesProgressed: number
  }
  performanceHistory: { week: string; score: number }[]
}

export function WorkerPerformanceDashboard() {
  const [loading, setLoading] = useState(true)
  const [workers, setWorkers] = useState<WorkerData[]>([])
  const [selectedWorker, setSelectedWorker] = useState<WorkerData | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('rank')
  const [filterDepartment, setFilterDepartment] = useState('all')

  useEffect(() => {
    setTimeout(() => {
      setWorkers([
        {
          id: '1',
          name: 'Adaeze Okonkwo',
          email: 'adaeze@church.org',
          department: 'Follow-Up',
          zone: 'Zone A',
          assignedConverts: 28,
          completedTasks: 145,
          pendingTasks: 8,
          avgResponseTime: 2.5,
          retentionRate: 92,
          avgHealthDelta: 12.5,
          points: 2450,
          rank: 1,
          trend: 'up',
          badges: ['Top Performer', 'Retention Champion', 'Streak Master'],
          metrics: { calls: 89, visits: 32, messages: 156, stagesProgressed: 18 },
          performanceHistory: [
            { week: 'W1', score: 85 },
            { week: 'W2', score: 88 },
            { week: 'W3', score: 92 },
            { week: 'W4', score: 95 },
          ],
        },
        {
          id: '2',
          name: 'Chukwuemeka Eze',
          email: 'chukwuemeka@church.org',
          department: 'Follow-Up',
          zone: 'Zone B',
          assignedConverts: 32,
          completedTasks: 132,
          pendingTasks: 12,
          avgResponseTime: 3.8,
          retentionRate: 85,
          avgHealthDelta: 8.2,
          points: 2180,
          rank: 2,
          trend: 'stable',
          badges: ['Consistent Performer'],
          metrics: { calls: 72, visits: 45, messages: 128, stagesProgressed: 14 },
          performanceHistory: [
            { week: 'W1', score: 80 },
            { week: 'W2', score: 82 },
            { week: 'W3', score: 81 },
            { week: 'W4', score: 84 },
          ],
        },
        {
          id: '3',
          name: 'Blessing Ibrahim',
          email: 'blessing@church.org',
          department: 'Mentorship',
          zone: 'Zone A',
          assignedConverts: 15,
          completedTasks: 98,
          pendingTasks: 5,
          avgResponseTime: 1.8,
          retentionRate: 95,
          avgHealthDelta: 15.8,
          points: 1950,
          rank: 3,
          trend: 'up',
          badges: ['Mentor Excellence', 'Quick Responder'],
          metrics: { calls: 45, visits: 28, messages: 89, stagesProgressed: 12 },
          performanceHistory: [
            { week: 'W1', score: 78 },
            { week: 'W2', score: 82 },
            { week: 'W3', score: 88 },
            { week: 'W4', score: 91 },
          ],
        },
        {
          id: '4',
          name: 'Oluwaseun Adeyemi',
          email: 'oluwaseun@church.org',
          department: 'Follow-Up',
          zone: 'Zone C',
          assignedConverts: 25,
          completedTasks: 118,
          pendingTasks: 15,
          avgResponseTime: 4.5,
          retentionRate: 78,
          avgHealthDelta: 5.4,
          points: 1720,
          rank: 4,
          trend: 'down',
          badges: [],
          metrics: { calls: 58, visits: 22, messages: 95, stagesProgressed: 10 },
          performanceHistory: [
            { week: 'W1', score: 82 },
            { week: 'W2', score: 78 },
            { week: 'W3', score: 75 },
            { week: 'W4', score: 72 },
          ],
        },
        {
          id: '5',
          name: 'Ngozi Okafor',
          email: 'ngozi@church.org',
          department: 'Evangelism',
          zone: 'Zone B',
          assignedConverts: 35,
          completedTasks: 156,
          pendingTasks: 6,
          avgResponseTime: 2.2,
          retentionRate: 88,
          avgHealthDelta: 10.3,
          points: 2650,
          rank: 0,
          trend: 'up',
          badges: ['Evangelism Star', 'High Volume'],
          metrics: { calls: 102, visits: 38, messages: 180, stagesProgressed: 22 },
          performanceHistory: [
            { week: 'W1', score: 88 },
            { week: 'W2', score: 90 },
            { week: 'W3', score: 93 },
            { week: 'W4', score: 96 },
          ],
        },
      ])
      setLoading(false)
    }, 500)
  }, [])

  const sortedWorkers = [...workers]
    .filter(w => filterDepartment === 'all' || w.department === filterDepartment)
    .filter(w => w.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      switch (sortBy) {
        case 'points': return b.points - a.points
        case 'retention': return b.retentionRate - a.retentionRate
        case 'tasks': return b.completedTasks - a.completedTasks
        default: return a.rank - b.rank
      }
    })

  const topPerformer = workers.find(w => w.rank === 1)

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
          <h2 className="text-2xl font-bold">Worker Performance</h2>
          <p className="text-muted-foreground">Track and analyze worker effectiveness</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Top Performer Highlight */}
      {topPerformer && (
        <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950/20 dark:to-amber-950/20 border-yellow-500">
          <CardContent className="p-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={topPerformer.avatar} />
                  <AvatarFallback className="text-2xl bg-yellow-500 text-white">
                    {topPerformer.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -top-2 -right-2">
                  <Trophy className="h-8 w-8 text-yellow-500" />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold">{topPerformer.name}</h3>
                  <Badge className="bg-yellow-500">Top Performer</Badge>
                </div>
                <p className="text-muted-foreground">{topPerformer.department} • {topPerformer.zone}</p>
                <div className="flex items-center gap-6 mt-3">
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span className="font-bold">{topPerformer.points.toLocaleString()} points</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-green-500" />
                    <span className="font-bold">{topPerformer.retentionRate}% retention</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-500" />
                    <span className="font-bold">+{topPerformer.avgHealthDelta} avg health delta</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {topPerformer.badges.map(badge => (
                  <Badge key={badge} variant="secondary">{badge}</Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search workers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterDepartment} onValueChange={setFilterDepartment}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            <SelectItem value="Follow-Up">Follow-Up</SelectItem>
            <SelectItem value="Mentorship">Mentorship</SelectItem>
            <SelectItem value="Evangelism">Evangelism</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rank">Rank</SelectItem>
            <SelectItem value="points">Points</SelectItem>
            <SelectItem value="retention">Retention</SelectItem>
            <SelectItem value="tasks">Tasks Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Leaderboard Table */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Leaderboard</CardTitle>
          <CardDescription>Ranked by overall performance score</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Rank</TableHead>
                <TableHead>Worker</TableHead>
                <TableHead className="text-right">Converts</TableHead>
                <TableHead className="text-right">Tasks</TableHead>
                <TableHead className="text-right">Response Time</TableHead>
                <TableHead className="text-right">Retention</TableHead>
                <TableHead className="text-right">Health Δ</TableHead>
                <TableHead className="text-right">Points</TableHead>
                <TableHead className="text-right">Trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedWorkers.map((worker, index) => (
                <TableRow 
                  key={worker.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => setSelectedWorker(worker)}
                >
                  <TableCell>
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted font-bold">
                      {index + 1}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={worker.avatar} />
                        <AvatarFallback>
                          {worker.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{worker.name}</p>
                        <p className="text-xs text-muted-foreground">{worker.department}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{worker.assignedConverts}</TableCell>
                  <TableCell className="text-right">
                    <div>
                      <p className="font-medium">{worker.completedTasks}</p>
                      <p className="text-xs text-muted-foreground">{worker.pendingTasks} pending</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={worker.avgResponseTime <= 3 ? 'text-green-500' : worker.avgResponseTime <= 5 ? 'text-yellow-500' : 'text-red-500'}>
                      {worker.avgResponseTime}h
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={worker.retentionRate >= 85 ? 'default' : worker.retentionRate >= 75 ? 'secondary' : 'destructive'}>
                      {worker.retentionRate}%
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="text-green-500">+{worker.avgHealthDelta}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="font-bold">{worker.points.toLocaleString()}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    {worker.trend === 'up' ? (
                      <ChevronUp className="h-5 w-5 text-green-500 inline" />
                    ) : worker.trend === 'down' ? (
                      <ChevronDown className="h-5 w-5 text-red-500 inline" />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Worker Detail Dialog */}
      <Dialog open={!!selectedWorker} onOpenChange={() => setSelectedWorker(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Worker Performance Details</DialogTitle>
            <DialogDescription>Detailed metrics and performance history</DialogDescription>
          </DialogHeader>
          {selectedWorker && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedWorker.avatar} />
                  <AvatarFallback className="text-xl">
                    {selectedWorker.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-bold">{selectedWorker.name}</h3>
                  <p className="text-muted-foreground">{selectedWorker.department} • {selectedWorker.zone}</p>
                  <div className="flex gap-2 mt-2">
                    {selectedWorker.badges.map(badge => (
                      <Badge key={badge} variant="secondary">{badge}</Badge>
                    ))}
                  </div>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-3xl font-bold">{selectedWorker.points.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">points</p>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <Phone className="h-6 w-6 mx-auto text-blue-500" />
                    <p className="text-2xl font-bold mt-2">{selectedWorker.metrics.calls}</p>
                    <p className="text-xs text-muted-foreground">Calls Made</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Users className="h-6 w-6 mx-auto text-green-500" />
                    <p className="text-2xl font-bold mt-2">{selectedWorker.metrics.visits}</p>
                    <p className="text-xs text-muted-foreground">Visits Done</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <MessageSquare className="h-6 w-6 mx-auto text-purple-500" />
                    <p className="text-2xl font-bold mt-2">{selectedWorker.metrics.messages}</p>
                    <p className="text-xs text-muted-foreground">Messages Sent</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Target className="h-6 w-6 mx-auto text-orange-500" />
                    <p className="text-2xl font-bold mt-2">{selectedWorker.metrics.stagesProgressed}</p>
                    <p className="text-xs text-muted-foreground">Stages Progressed</p>
                  </CardContent>
                </Card>
              </div>

              {/* Performance Chart */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Performance Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={selectedWorker.performanceHistory}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="week" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Performance Distribution */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Activity Distribution</CardTitle>
            <CardDescription>Worker activities by type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={workers.slice(0, 5).map(w => ({
                    name: w.name.split(' ')[0],
                    calls: w.metrics.calls,
                    visits: w.metrics.visits,
                    messages: w.metrics.messages,
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="calls" name="Calls" fill="#3B82F6" />
                  <Bar dataKey="visits" name="Visits" fill="#22C55E" />
                  <Bar dataKey="messages" name="Messages" fill="#8B5CF6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
            <CardDescription>Average performance across all workers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={[
                  { metric: 'Retention Rate', value: workers.reduce((a, b) => a + b.retentionRate, 0) / workers.length },
                  { metric: 'Response Time', value: 100 - workers.reduce((a, b) => a + b.avgResponseTime, 0) / workers.length * 10 },
                  { metric: 'Health Delta', value: workers.reduce((a, b) => a + b.avgHealthDelta, 0) / workers.length * 5 },
                  { metric: 'Task Completion', value: workers.reduce((a, b) => a + (b.completedTasks / (b.completedTasks + b.pendingTasks)) * 100, 0) / workers.length },
                  { metric: 'Volume', value: workers.reduce((a, b) => a + (b.assignedConverts / 40) * 100, 0) / workers.length },
                ]}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" />
                  <PolarRadiusAxis domain={[0, 100]} />
                  <Radar name="Team Average" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
