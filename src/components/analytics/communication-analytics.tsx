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
  LineChart,
  Line,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ComposedChart,
} from 'recharts'
import {
  MessageSquare,
  Phone,
  Mail,
  Smartphone,
  Send,
  Clock,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  RefreshCw,
  Zap,
} from 'lucide-react'

interface ChannelData {
  channel: string
  sent: number
  delivered: number
  opened: number
  responded: number
  deliveryRate: number
  openRate: number
  responseRate: number
  color: string
}

interface DailyMetric {
  date: string
  sms: number
  whatsapp: number
  email: number
  voice: number
}

interface TemplatePerformance {
  id: string
  name: string
  channel: string
  sent: number
  responseRate: number
  avgResponseTime: number
  category: string
}

export function CommunicationAnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState('30d')
  const [loading, setLoading] = useState(true)
  const [channelData, setChannelData] = useState<ChannelData[]>([])
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetric[]>([])
  const [templates, setTemplates] = useState<TemplatePerformance[]>([])

  useEffect(() => {
    setTimeout(() => {
      setChannelData([
        { channel: 'SMS', sent: 1245, delivered: 1198, opened: 0, responded: 423, deliveryRate: 96.2, openRate: 0, responseRate: 35.3, color: '#3B82F6' },
        { channel: 'WhatsApp', sent: 856, delivered: 850, opened: 782, responded: 389, deliveryRate: 99.3, openRate: 91.8, responseRate: 45.4, color: '#22C55E' },
        { channel: 'Email', sent: 423, delivered: 418, opened: 256, responded: 87, deliveryRate: 98.8, openRate: 60.5, responseRate: 20.6, color: '#8B5CF6' },
        { channel: 'Voice', sent: 156, delivered: 98, opened: 0, responded: 72, deliveryRate: 62.8, openRate: 0, responseRate: 46.2, color: '#F59E0B' },
      ])

      setDailyMetrics([
        { date: 'Mon', sms: 45, whatsapp: 32, email: 15, voice: 8 },
        { date: 'Tue', sms: 52, whatsapp: 38, email: 18, voice: 6 },
        { date: 'Wed', sms: 48, whatsapp: 45, email: 22, voice: 12 },
        { date: 'Thu', sms: 61, whatsapp: 52, email: 28, voice: 10 },
        { date: 'Fri', sms: 55, whatsapp: 48, email: 20, voice: 15 },
        { date: 'Sat', sms: 38, whatsapp: 28, email: 12, voice: 5 },
        { date: 'Sun', sms: 42, whatsapp: 35, email: 8, voice: 8 },
      ])

      setTemplates([
        { id: '1', name: 'Welcome Message', channel: 'WhatsApp', sent: 245, responseRate: 68, avgResponseTime: 2.5, category: 'onboarding' },
        { id: '2', name: 'Service Reminder', channel: 'SMS', sent: 189, responseRate: 42, avgResponseTime: 8.3, category: 'engagement' },
        { id: '3', name: 'Class Invitation', channel: 'WhatsApp', sent: 156, responseRate: 55, avgResponseTime: 4.2, category: 'growth' },
        { id: '4', name: 'Missed Service Follow-Up', channel: 'SMS', sent: 134, responseRate: 38, avgResponseTime: 12.5, category: 'retention' },
        { id: '5', name: 'Baptism Invitation', channel: 'WhatsApp', sent: 98, responseRate: 72, avgResponseTime: 3.1, category: 'milestone' },
        { id: '6', name: 'Weekly Newsletter', channel: 'Email', sent: 418, responseRate: 22, avgResponseTime: 24.0, category: 'engagement' },
      ])

      setLoading(false)
    }, 500)
  }, [timeRange])

  const totalSent = channelData.reduce((sum, c) => sum + c.sent, 0)
  const totalDelivered = channelData.reduce((sum, c) => sum + c.delivered, 0)
  const totalResponded = channelData.reduce((sum, c) => sum + c.responded, 0)
  const avgDeliveryRate = (totalDelivered / totalSent) * 100
  const avgResponseRate = (totalResponded / totalDelivered) * 100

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
          <h2 className="text-2xl font-bold">Communication Analytics</h2>
          <p className="text-muted-foreground">Track message performance across all channels</p>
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
            </SelectContent>
          </Select>
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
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
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Sent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-green-500">+15%</span> from last period
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Delivery Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgDeliveryRate.toFixed(1)}%</div>
            <Progress value={avgDeliveryRate} className="h-2 mt-2" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Response Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgResponseRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <span className="text-green-500">+5.2%</span> improved
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Best Channel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-green-500" />
              WhatsApp
            </div>
            <p className="text-xs text-muted-foreground">45.4% response rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Channel Performance */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Channel Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Channel Performance Comparison</CardTitle>
            <CardDescription>Messages sent by channel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channelData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="channel" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="sent" name="Sent" fill="#3B82F6" />
                  <Bar dataKey="delivered" name="Delivered" fill="#22C55E" />
                  <Bar dataKey="responded" name="Responded" fill="#8B5CF6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Channel Distribution Pie */}
        <Card>
          <CardHeader>
            <CardTitle>Channel Distribution</CardTitle>
            <CardDescription>Message volume by channel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelData}
                    dataKey="sent"
                    nameKey="channel"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ channel, percent }) => `${channel} ${(percent * 100).toFixed(0)}%`}
                  >
                    {channelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Volume Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Message Volume</CardTitle>
          <CardDescription>Messages sent per day by channel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyMetrics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="sms" name="SMS" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                <Area type="monotone" dataKey="whatsapp" name="WhatsApp" stackId="1" stroke="#22C55E" fill="#22C55E" fillOpacity={0.6} />
                <Area type="monotone" dataKey="email" name="Email" stackId="1" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.6} />
                <Area type="monotone" dataKey="voice" name="Voice" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Channel Metrics Detail */}
      <Card>
        <CardHeader>
          <CardTitle>Channel Metrics</CardTitle>
          <CardDescription>Detailed performance metrics by channel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            {channelData.map((channel) => (
              <Card key={channel.channel}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: `${channel.color}20` }}
                    >
                      {channel.channel === 'SMS' && <Smartphone className="h-5 w-5" style={{ color: channel.color }} />}
                      {channel.channel === 'WhatsApp' && <MessageSquare className="h-5 w-5" style={{ color: channel.color }} />}
                      {channel.channel === 'Email' && <Mail className="h-5 w-5" style={{ color: channel.color }} />}
                      {channel.channel === 'Voice' && <Phone className="h-5 w-5" style={{ color: channel.color }} />}
                    </div>
                    <div>
                      <p className="font-medium">{channel.channel}</p>
                      <p className="text-xs text-muted-foreground">{channel.sent.toLocaleString()} sent</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Delivery Rate</span>
                        <span className="font-medium">{channel.deliveryRate}%</span>
                      </div>
                      <Progress value={channel.deliveryRate} className="h-2" />
                    </div>
                    
                    {channel.openRate > 0 && (
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Open Rate</span>
                          <span className="font-medium">{channel.openRate}%</span>
                        </div>
                        <Progress value={channel.openRate} className="h-2" />
                      </div>
                    )}
                    
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Response Rate</span>
                        <span className="font-medium">{channel.responseRate}%</span>
                      </div>
                      <Progress value={channel.responseRate} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Template Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Template Performance</CardTitle>
          <CardDescription>Response rates by message template</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {templates.map((template) => (
              <div key={template.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    {template.channel === 'WhatsApp' ? (
                      <MessageSquare className="h-5 w-5 text-green-500" />
                    ) : template.channel === 'SMS' ? (
                      <Smartphone className="h-5 w-5 text-blue-500" />
                    ) : (
                      <Mail className="h-5 w-5 text-purple-500" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{template.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {template.channel} • {template.category}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Sent</p>
                    <p className="font-medium">{template.sent}</p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Response Rate</p>
                    <div className="flex items-center gap-2">
                      <Progress value={template.responseRate} className="w-16 h-2" />
                      <span className={`font-medium ${template.responseRate >= 50 ? 'text-green-500' : template.responseRate >= 30 ? 'text-yellow-500' : 'text-red-500'}`}>
                        {template.responseRate}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Avg Response</p>
                    <p className="font-medium">{template.avgResponseTime}h</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card className="border-purple-500 bg-purple-50 dark:bg-purple-950/20">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <Zap className="h-5 w-5 text-purple-500 mt-0.5" />
            <div>
              <p className="font-medium text-purple-800 dark:text-purple-200">
                AI-Powered Insight
              </p>
              <p className="text-sm text-purple-700 dark:text-purple-300 mt-1">
                WhatsApp consistently outperforms other channels with a 45.4% response rate. 
                Consider prioritizing WhatsApp for time-sensitive communications like class invitations 
                and follow-ups. Email works best for detailed content like newsletters. 
                Voice calls show high engagement when answered but low answer rates—schedule calls 
                between 2-4pm for optimal pickup rates.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
