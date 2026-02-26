'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Plug,
  Plus,
  Settings,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Key,
  Calendar,
  Activity,
  Zap,
  Webhook,
  CreditCard,
  MessageSquare,
  Phone,
  Mail,
  Smartphone,
} from 'lucide-react'

interface Integration {
  id: string
  name: string
  category: string
  description: string
  icon: React.ReactNode
  status: 'connected' | 'disconnected' | 'error'
  lastSync?: string
  config?: Record<string, any>
}

const integrations: Integration[] = [
  {
    id: 'africas-talking',
    name: "Africa's Talking",
    category: 'Communication',
    description: 'SMS and Voice gateway for African markets',
    icon: <Phone className="h-6 w-6" />,
    status: 'connected',
    lastSync: '2 minutes ago',
  },
  {
    id: 'twilio',
    name: 'Twilio',
    category: 'Communication',
    description: 'SMS, Voice, and Video platform',
    icon: <Smartphone className="h-6 w-6" />,
    status: 'disconnected',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    category: 'Communication',
    description: 'WhatsApp Business API integration',
    icon: <MessageSquare className="h-6 w-6" />,
    status: 'connected',
    lastSync: '1 minute ago',
  },
  {
    id: 'sendgrid',
    name: 'SendGrid',
    category: 'Communication',
    description: 'Email delivery service',
    icon: <Mail className="h-6 w-6" />,
    status: 'connected',
    lastSync: '5 minutes ago',
  },
  {
    id: 'firebase',
    name: 'Firebase Cloud Messaging',
    category: 'Notifications',
    description: 'Push notifications for mobile apps',
    icon: <Zap className="h-6 w-6" />,
    status: 'connected',
    lastSync: 'Real-time',
  },
  {
    id: 'paystack',
    name: 'Paystack',
    category: 'Payments',
    description: 'Payment processing for Nigeria',
    icon: <CreditCard className="h-6 w-6" />,
    status: 'disconnected',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'Payments',
    description: 'Global payment processing',
    icon: <CreditCard className="h-6 w-6" />,
    status: 'disconnected',
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    category: 'Productivity',
    description: 'Sync services and events',
    icon: <Calendar className="h-6 w-6" />,
    status: 'error',
    lastSync: 'Failed 1 hour ago',
  },
]

const webhooks = [
  { id: '1', event: 'convert.created', url: 'https://example.com/webhook/convert', status: 'active', lastTriggered: '5 min ago' },
  { id: '2', event: 'convert.stage_changed', url: 'https://example.com/webhook/stage', status: 'active', lastTriggered: '1 hour ago' },
  { id: '3', event: 'alert.created', url: 'https://example.com/webhook/alert', status: 'active', lastTriggered: '30 min ago' },
  { id: '4', event: 'task.completed', url: 'https://example.com/webhook/task', status: 'inactive', lastTriggered: '2 days ago' },
]

const categories = ['All', 'Communication', 'Notifications', 'Payments', 'Productivity', 'Analytics']

export function IntegrationHub() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [showConfigDialog, setShowConfigDialog] = useState(false)
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null)
  const [showAddWebhook, setShowAddWebhook] = useState(false)

  const filteredIntegrations = selectedCategory === 'All' 
    ? integrations 
    : integrations.filter(i => i.category === selectedCategory)

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'connected': return <Badge className="bg-green-500">Connected</Badge>
      case 'disconnected': return <Badge variant="secondary">Disconnected</Badge>
      case 'error': return <Badge className="bg-red-500">Error</Badge>
      default: return <Badge variant="outline">Unknown</Badge>
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'disconnected': return <XCircle className="h-5 w-5 text-gray-400" />
      case 'error': return <AlertCircle className="h-5 w-5 text-red-500" />
      default: return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Plug className="h-6 w-6" />
            Integration Hub
          </h2>
          <p className="text-muted-foreground">Manage third-party integrations and webhooks</p>
        </div>
        <Button variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Sync All
        </Button>
      </div>

      <Tabs defaultValue="integrations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="api-keys">API Keys</TabsTrigger>
        </TabsList>

        {/* Integrations Tab */}
        <TabsContent value="integrations">
          <div className="flex items-center gap-2 mb-4">
            {categories.map(cat => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredIntegrations.map((integration) => (
              <Card key={integration.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        {integration.icon}
                      </div>
                      <div>
                        <CardTitle className="text-base">{integration.name}</CardTitle>
                        <CardDescription>{integration.category}</CardDescription>
                      </div>
                    </div>
                    {getStatusIcon(integration.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {integration.description}
                  </p>
                  
                  {integration.lastSync && (
                    <p className="text-xs text-muted-foreground mb-3">
                      <Activity className="h-3 w-3 inline mr-1" />
                      Last sync: {integration.lastSync}
                    </p>
                  )}
                  
                  <div className="flex items-center gap-2">
                    {getStatusBadge(integration.status)}
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setSelectedIntegration(integration)
                        setShowConfigDialog(true)
                      }}
                    >
                      <Settings className="h-4 w-4 mr-1" />
                      Configure
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Webhooks Tab */}
        <TabsContent value="webhooks">
          <div className="flex justify-end mb-4">
            <Dialog open={showAddWebhook} onOpenChange={setShowAddWebhook}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Webhook
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Webhook</DialogTitle>
                  <DialogDescription>Configure a new webhook endpoint</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Event</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select event" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="convert.created">Convert Created</SelectItem>
                        <SelectItem value="convert.stage_changed">Stage Changed</SelectItem>
                        <SelectItem value="alert.created">Alert Created</SelectItem>
                        <SelectItem value="task.completed">Task Completed</SelectItem>
                        <SelectItem value="message.sent">Message Sent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Endpoint URL</Label>
                    <Input placeholder="https://your-server.com/webhook" />
                  </div>
                  <div className="space-y-2">
                    <Label>Secret Key (optional)</Label>
                    <Input type="password" placeholder="Enter secret for signature verification" />
                  </div>
                  <Button className="w-full">Create Webhook</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Webhook className="h-5 w-5" />
                Active Webhooks
              </CardTitle>
              <CardDescription>HTTP endpoints that receive event notifications</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event</TableHead>
                    <TableHead>Endpoint URL</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Triggered</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {webhooks.map((webhook) => (
                    <TableRow key={webhook.id}>
                      <TableCell>
                        <code className="text-sm bg-muted px-2 py-1 rounded">{webhook.event}</code>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm truncate max-w-[200px] block">{webhook.url}</span>
                      </TableCell>
                      <TableCell>
                        <Badge className={webhook.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}>
                          {webhook.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {webhook.lastTriggered}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            Test
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Webhook Events Log */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Recent Webhook Events</CardTitle>
              <CardDescription>Last 10 webhook deliveries</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { event: 'convert.created', status: 200, time: '2 min ago' },
                  { event: 'alert.created', status: 200, time: '5 min ago' },
                  { event: 'convert.stage_changed', status: 200, time: '10 min ago' },
                  { event: 'task.completed', status: 500, time: '1 hour ago' },
                  { event: 'convert.created', status: 200, time: '2 hours ago' },
                ].map((log, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant={log.status === 200 ? 'default' : 'destructive'}>
                        {log.status}
                      </Badge>
                      <code className="text-sm">{log.event}</code>
                    </div>
                    <span className="text-sm text-muted-foreground">{log.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Keys Tab */}
        <TabsContent value="api-keys">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>Manage API keys for external access</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Production Key</p>
                    <code className="text-xs text-muted-foreground">pk_live_****************************XyZ</code>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>Active</Badge>
                    <Button variant="ghost" size="sm">Reveal</Button>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Test Key</p>
                    <code className="text-xs text-muted-foreground">pk_test_****************************AbC</code>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Test</Badge>
                    <Button variant="ghost" size="sm">Reveal</Button>
                  </div>
                </div>

                <Button variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Generate New Key
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>API Usage</CardTitle>
                <CardDescription>This month&apos;s API usage statistics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg text-center">
                    <p className="text-2xl font-bold">45,230</p>
                    <p className="text-sm text-muted-foreground">Total Requests</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <p className="text-2xl font-bold">99.5%</p>
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <p className="text-2xl font-bold">128ms</p>
                    <p className="text-sm text-muted-foreground">Avg Response</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <p className="text-2xl font-bold">3</p>
                    <p className="text-sm text-muted-foreground">Active Apps</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Rate Limit Usage</span>
                    <span>45,230 / 100,000</span>
                  </div>
                  <Progress value={45} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Rate Limits</CardTitle>
              <CardDescription>Current API rate limit configuration</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Endpoint Category</TableHead>
                    <TableHead>Limit</TableHead>
                    <TableHead>Window</TableHead>
                    <TableHead>Current Usage</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Read Operations</TableCell>
                    <TableCell>1,000</TableCell>
                    <TableCell>Per minute</TableCell>
                    <TableCell>234</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Write Operations</TableCell>
                    <TableCell>100</TableCell>
                    <TableCell>Per minute</TableCell>
                    <TableCell>45</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Bulk Operations</TableCell>
                    <TableCell>10</TableCell>
                    <TableCell>Per minute</TableCell>
                    <TableCell>2</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>AI Operations</TableCell>
                    <TableCell>50</TableCell>
                    <TableCell>Per minute</TableCell>
                    <TableCell>12</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Integration Config Dialog */}
      <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Configure {selectedIntegration?.name}</DialogTitle>
            <DialogDescription>{selectedIntegration?.description}</DialogDescription>
          </DialogHeader>
          {selectedIntegration && (
            <div className="space-y-4">
              {selectedIntegration.status === 'connected' ? (
                <>
                  <div className="space-y-2">
                    <Label>API Key</Label>
                    <Input type="password" value="sk_****************************abc" />
                  </div>
                  <div className="space-y-2">
                    <Label>Webhook URL</Label>
                    <Input value="https://api.example.com/webhook" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Enabled</p>
                      <p className="text-sm text-muted-foreground">Enable this integration</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="destructive" className="flex-1">Disconnect</Button>
                    <Button className="flex-1">Save Changes</Button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label>API Key</Label>
                    <Input placeholder="Enter your API key" />
                  </div>
                  <div className="space-y-2">
                    <Label>API Secret</Label>
                    <Input type="password" placeholder="Enter your API secret" />
                  </div>
                  <Button className="w-full">
                    <Key className="h-4 w-4 mr-2" />
                    Connect
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
