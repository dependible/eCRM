'use client'

import { useState, useEffect, useRef } from 'react'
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
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts'
import {
  Activity,
  Cpu,
  HardDrive,
  Wifi,
  Server,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  TrendingUp,
} from 'lucide-react'

interface SystemMetric {
  name: string
  value: number
  unit: string
  status: 'healthy' | 'warning' | 'critical'
  trend: 'up' | 'down' | 'stable'
  history: { time: string; value: number }[]
}

interface PerformanceMetrics {
  cpu: SystemMetric
  memory: SystemMetric
  disk: SystemMetric
  network: SystemMetric
  responseTime: SystemMetric
  throughput: SystemMetric
}

const generateHistory = (base: number, variance: number) => {
  const history = []
  for (let i = 12; i >= 0; i--) {
    history.push({
      time: `${i * 5}m ago`,
      value: base + (Math.random() - 0.5) * variance
    })
  }
  return history
}

const generateMetrics = (): PerformanceMetrics => ({
  cpu: {
    name: 'CPU Usage',
    value: 42,
    unit: '%',
    status: 'healthy',
    trend: 'stable',
    history: generateHistory(42, 20)
  },
  memory: {
    name: 'Memory Usage',
    value: 68,
    unit: '%',
    status: 'healthy',
    trend: 'up',
    history: generateHistory(68, 15)
  },
  disk: {
    name: 'Disk Usage',
    value: 73,
    unit: '%',
    status: 'warning',
    trend: 'up',
    history: generateHistory(73, 5)
  },
  network: {
    name: 'Network I/O',
    value: 156,
    unit: 'MB/s',
    status: 'healthy',
    trend: 'stable',
    history: generateHistory(156, 80)
  },
  responseTime: {
    name: 'Avg Response Time',
    value: 145,
    unit: 'ms',
    status: 'healthy',
    trend: 'down',
    history: generateHistory(145, 50)
  },
  throughput: {
    name: 'Requests/min',
    value: 2450,
    unit: 'req',
    status: 'healthy',
    trend: 'up',
    history: generateHistory(2450, 500)
  }
})

const servicesData = [
  { name: 'API Server', status: 'healthy', uptime: '99.98%', responseTime: '45ms' },
  { name: 'Database', status: 'healthy', uptime: '99.99%', responseTime: '12ms' },
  { name: 'Redis Cache', status: 'healthy', uptime: '99.95%', responseTime: '2ms' },
  { name: 'AI Service', status: 'healthy', uptime: '99.90%', responseTime: '230ms' },
  { name: 'Voice Gateway', status: 'warning', uptime: '98.50%', responseTime: '180ms' },
]

const alertsData = [
  { id: 1, severity: 'warning', message: 'Disk usage above 70%', time: '5m ago', resolved: false },
  { id: 2, severity: 'info', message: 'AI model retrained successfully', time: '1h ago', resolved: true },
  { id: 3, severity: 'critical', message: 'Voice gateway latency spike', time: '2h ago', resolved: true },
]

function usePerformanceMetrics(timeRange: string) {
  const [metrics, setMetrics] = useState<PerformanceMetrics>(() => generateMetrics())
  const [refreshing, setRefreshing] = useState(false)
  
  const refresh = () => {
    setRefreshing(true)
    // Use requestAnimationFrame to defer state updates
    requestAnimationFrame(() => {
      setTimeout(() => {
        setMetrics(generateMetrics())
        setRefreshing(false)
      }, 300)
    })
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(generateMetrics())
    }, 30000)
    return () => clearInterval(interval)
  }, [timeRange])

  return { metrics, refreshing, refresh }
}

export function PerformanceMonitoringDashboard() {
  const [timeRange, setTimeRange] = useState('1h')
  const { metrics, refreshing, refresh } = usePerformanceMetrics(timeRange)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-500'
      case 'warning': return 'text-yellow-500'
      case 'critical': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const getStatusBg = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500'
      case 'warning': return 'bg-yellow-500'
      case 'critical': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Performance Monitoring</h2>
          <p className="text-muted-foreground">System health and performance metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15m">Last 15 min</SelectItem>
              <SelectItem value="1h">Last 1 hour</SelectItem>
              <SelectItem value="6h">Last 6 hours</SelectItem>
              <SelectItem value="24h">Last 24 hours</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={refresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* System Health Overview */}
      <div className="grid gap-4 md:grid-cols-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusBg(metrics.cpu.status)}`}>
                <Cpu className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">{metrics.cpu.value}%</p>
                <p className="text-xs text-muted-foreground">CPU</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusBg(metrics.memory.status)}`}>
                <Activity className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">{metrics.memory.value}%</p>
                <p className="text-xs text-muted-foreground">Memory</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusBg(metrics.disk.status)}`}>
                <HardDrive className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">{metrics.disk.value}%</p>
                <p className="text-xs text-muted-foreground">Disk</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusBg(metrics.network.status)}`}>
                <Wifi className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">{metrics.network.value}</p>
                <p className="text-xs text-muted-foreground">MB/s</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusBg(metrics.responseTime.status)}`}>
                <Clock className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">{metrics.responseTime.value}ms</p>
                <p className="text-xs text-muted-foreground">Response</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusBg(metrics.throughput.status)}`}>
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">{metrics.throughput.value}</p>
                <p className="text-xs text-muted-foreground">Req/min</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Performance Charts */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Performance Over Time</CardTitle>
              <CardDescription>CPU and Memory usage trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.cpu.history}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} name="CPU %" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Request Throughput</CardTitle>
              <CardDescription>Requests per minute over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.throughput.history}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#22C55E" strokeWidth={2} name="Requests/min" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Service Status & Alerts */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Service Status</CardTitle>
              <CardDescription>Health of system components</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {servicesData.map((service, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Server className={`h-5 w-5 ${getStatusColor(service.status)}`} />
                      <div>
                        <p className="font-medium text-sm">{service.name}</p>
                        <p className="text-xs text-muted-foreground">{service.uptime} uptime</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className={service.status === 'healthy' ? 'bg-green-500' : 'bg-yellow-500'}>
                        {service.status}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">{service.responseTime}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Alerts</CardTitle>
              <CardDescription>System notifications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alertsData.map((alert) => (
                  <div key={alert.id} className={`p-3 border rounded-lg ${alert.resolved ? 'opacity-60' : ''}`}>
                    <div className="flex items-start gap-3">
                      {alert.severity === 'critical' ? (
                        <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                      ) : alert.severity === 'warning' ? (
                        <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
                      ) : (
                        <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm">{alert.message}</p>
                        <p className="text-xs text-muted-foreground">{alert.time}</p>
                      </div>
                      {alert.resolved && (
                        <Badge variant="outline" className="text-xs">Resolved</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Optimization Recommendations */}
      <Card className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <TrendingUp className="h-5 w-5 text-blue-500 mt-0.5" />
            <div>
              <p className="font-medium text-blue-800 dark:text-blue-200">
                Optimization Recommendations
              </p>
              <ul className="text-sm text-blue-700 dark:text-blue-300 mt-2 space-y-1">
                <li>• Disk usage at 73% - Consider archiving old interaction logs</li>
                <li>• Voice gateway showing higher latency - Check SIP trunk connectivity</li>
                <li>• Memory trend increasing - Schedule cache invalidation job</li>
              </ul>
              <Button size="sm" variant="outline" className="mt-3">
                View All Recommendations
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
