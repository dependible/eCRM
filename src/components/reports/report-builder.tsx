'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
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
  FileText,
  Download,
  Calendar,
  Mail,
  Clock,
  Plus,
  Trash2,
  Edit,
  Play,
  FileSpreadsheet,
  FileDown,
  Send,
  Settings,
  BarChart,
  Users,
  Heart,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react'

interface ReportTemplate {
  id: string
  name: string
  description: string
  category: string
  format: 'pdf' | 'csv' | 'excel'
  lastGenerated?: string
  metrics: string[]
}

interface ScheduledReport {
  id: string
  name: string
  frequency: 'daily' | 'weekly' | 'monthly'
  recipients: string[]
  nextRun: string
  lastRun?: string
  status: 'active' | 'paused'
}

const reportTemplates: ReportTemplate[] = [
  {
    id: '1',
    name: 'Weekly Executive Summary',
    description: 'High-level overview of key metrics for leadership',
    category: 'executive',
    format: 'pdf',
    lastGenerated: '2026-02-02T10:30:00',
    metrics: ['Total Converts', 'Retention Rate', 'At-Risk Count', 'Worker Performance'],
  },
  {
    id: '2',
    name: 'Converts Detail Report',
    description: 'Comprehensive list of all converts with full details',
    category: 'operational',
    format: 'excel',
    lastGenerated: '2026-02-01T14:00:00',
    metrics: ['Personal Info', 'Health Score', 'Stage', 'Assignments', 'Interactions'],
  },
  {
    id: '3',
    name: 'Retention Funnel Analysis',
    description: 'Stage-by-stage conversion and drop-off analysis',
    category: 'analytics',
    format: 'pdf',
    metrics: ['Funnel Visualization', 'Drop-off Rates', 'Time in Stage'],
  },
  {
    id: '4',
    name: 'Worker Performance Report',
    description: 'Individual worker metrics and rankings',
    category: 'performance',
    format: 'pdf',
    metrics: ['Tasks Completed', 'Retention Rate', 'Response Time', 'Points'],
  },
  {
    id: '5',
    name: 'At-Risk Converts List',
    description: 'Converts needing immediate attention',
    category: 'alerts',
    format: 'csv',
    metrics: ['Name', 'Health Score', 'Risk Factors', 'Recommended Actions'],
  },
  {
    id: '6',
    name: 'Source Effectiveness Report',
    description: 'ROI analysis by acquisition channel',
    category: 'analytics',
    format: 'pdf',
    metrics: ['Source Distribution', 'Retention by Source', 'Cost Analysis'],
  },
]

const scheduledReports: ScheduledReport[] = [
  {
    id: 's1',
    name: 'Weekly Executive Summary',
    frequency: 'weekly',
    recipients: ['pastor@church.org', 'admin@church.org'],
    nextRun: '2026-02-09T08:00:00',
    lastRun: '2026-02-02T08:00:00',
    status: 'active',
  },
  {
    id: 's2',
    name: 'Daily At-Risk Alert',
    frequency: 'daily',
    recipients: ['team@church.org'],
    nextRun: '2026-02-04T06:00:00',
    lastRun: '2026-02-03T06:00:00',
    status: 'active',
  },
  {
    id: 's3',
    name: 'Monthly Performance Review',
    frequency: 'monthly',
    recipients: ['leadership@church.org'],
    nextRun: '2026-03-01T09:00:00',
    lastRun: '2026-02-01T09:00:00',
    status: 'active',
  },
]

export function ReportBuilder() {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([])
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  const [reportFormat, setReportFormat] = useState<'pdf' | 'csv' | 'excel'>('pdf')
  const [isGenerating, setIsGenerating] = useState(false)
  const [showScheduleDialog, setShowScheduleDialog] = useState(false)

  const availableMetrics = [
    { category: 'Convert Metrics', items: ['Total Converts', 'New This Period', 'Stage Distribution', 'Source Distribution'] },
    { category: 'Health & Retention', items: ['Health Score Distribution', 'Retention Rate', 'At-Risk Count', 'Churn Predictions'] },
    { category: 'Worker Performance', items: ['Tasks Completed', 'Response Time', 'Points Earned', 'Leaderboard'] },
    { category: 'Communication', items: ['Messages Sent', 'Response Rates', 'Channel Performance', 'Template Effectiveness'] },
    { category: 'Spiritual Growth', items: ['Class Enrollment', 'Attendance Rates', 'Milestones Achieved', 'Fellowship Participation'] },
  ]

  const handleGenerateReport = async () => {
    setIsGenerating(true)
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 2000))
    setIsGenerating(false)
    // In real app, would download the report
    alert('Report generated successfully!')
  }

  const handleExportData = (format: 'csv' | 'excel') => {
    console.log('Exporting as', format)
    // Simulate export
    alert(`${format.toUpperCase()} export started!`)
  }

  const toggleMetric = (metric: string) => {
    setSelectedMetrics(prev => 
      prev.includes(metric) 
        ? prev.filter(m => m !== metric)
        : [...prev, metric]
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Reports & Export</h2>
          <p className="text-muted-foreground">Generate, schedule, and export reports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleExportData('csv')}>
            <FileDown className="h-4 w-4 mr-2" />
            Quick CSV Export
          </Button>
          <Button variant="outline" onClick={() => handleExportData('excel')}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Quick Excel Export
          </Button>
        </div>
      </div>

      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList>
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
          <TabsTrigger value="builder">Custom Report Builder</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled Reports</TabsTrigger>
        </TabsList>

        {/* Report Templates */}
        <TabsContent value="templates">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reportTemplates.map((template) => (
              <Card key={template.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <CardTitle className="text-base">{template.name}</CardTitle>
                    </div>
                    <Badge variant="outline">{template.format.toUpperCase()}</Badge>
                  </div>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {template.metrics.slice(0, 3).map((m, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">{m}</Badge>
                    ))}
                    {template.metrics.length > 3 && (
                      <Badge variant="secondary" className="text-xs">+{template.metrics.length - 3} more</Badge>
                    )}
                  </div>
                  
                  {template.lastGenerated && (
                    <p className="text-xs text-muted-foreground mb-3">
                      Last generated: {new Date(template.lastGenerated).toLocaleDateString()}
                    </p>
                  )}
                  
                  <div className="flex gap-2">
                    <Button className="flex-1" size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Generate
                    </Button>
                    <Button variant="outline" size="sm">
                      <Mail className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Custom Report Builder */}
        <TabsContent value="builder">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Metric Selection */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Select Metrics</CardTitle>
                  <CardDescription>Choose the data to include in your report</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {availableMetrics.map((category) => (
                      <div key={category.category}>
                        <h4 className="font-medium mb-3">{category.category}</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {category.items.map((item) => (
                            <div key={item} className="flex items-center space-x-2">
                              <Checkbox 
                                id={item}
                                checked={selectedMetrics.includes(item)}
                                onCheckedChange={() => toggleMetric(item)}
                              />
                              <label htmlFor={item} className="text-sm cursor-pointer">{item}</label>
                            </div>
                          ))}
                        </div>
                        <Separator className="mt-4" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Report Configuration */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Report Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Date Range</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input 
                        type="date" 
                        value={dateRange.start}
                        onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                        placeholder="Start"
                      />
                      <Input 
                        type="date"
                        value={dateRange.end}
                        onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                        placeholder="End"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Format</Label>
                    <Select value={reportFormat} onValueChange={(v: any) => setReportFormat(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pdf">PDF Document</SelectItem>
                        <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                        <SelectItem value="csv">CSV File</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Selected Metrics</Label>
                    <div className="min-h-[60px] border rounded-md p-2">
                      {selectedMetrics.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No metrics selected</p>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {selectedMetrics.map((m) => (
                            <Badge key={m} variant="secondary" className="text-xs">
                              {m}
                              <button 
                                className="ml-1 hover:text-destructive"
                                onClick={() => toggleMetric(m)}
                              >
                                ×
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={handleGenerateReport}
                    disabled={selectedMetrics.length === 0 || isGenerating}
                  >
                    {isGenerating ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4 mr-2" />
                    )}
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Schedule Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full">
                        <Clock className="h-4 w-4 mr-2" />
                        Schedule for Later
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Schedule Report Delivery</DialogTitle>
                        <DialogDescription>
                          Set up recurring report delivery
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Frequency</Label>
                          <Select defaultValue="weekly">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="monthly">Monthly</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label>Delivery Time</Label>
                          <Input type="time" defaultValue="08:00" />
                        </div>
                        
                        <div className="space-y-2">
                          <Label>Recipients</Label>
                          <Input placeholder="email@church.org" />
                          <p className="text-xs text-muted-foreground">Comma-separated email addresses</p>
                        </div>
                        
                        <Button className="w-full">
                          <Calendar className="h-4 w-4 mr-2" />
                          Create Schedule
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Scheduled Reports */}
        <TabsContent value="scheduled">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Scheduled Reports</CardTitle>
                  <CardDescription>Automated report delivery schedules</CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Schedule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report Name</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Next Run</TableHead>
                    <TableHead>Last Run</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scheduledReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">{report.frequency}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{report.recipients.length} recipient(s)</span>
                      </TableCell>
                      <TableCell>
                        {new Date(report.nextRun).toLocaleDateString()} at{' '}
                        {new Date(report.nextRun).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell>
                        {report.lastRun ? new Date(report.lastRun).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge className={report.status === 'active' ? 'bg-green-500' : ''}>
                          {report.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Play className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <FileText className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">6</p>
                <p className="text-xs text-muted-foreground">Report Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">3</p>
                <p className="text-xs text-muted-foreground">Scheduled Reports</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <Download className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">24</p>
                <p className="text-xs text-muted-foreground">Reports Generated</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <Send className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">156</p>
                <p className="text-xs text-muted-foreground">Emails Sent</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
