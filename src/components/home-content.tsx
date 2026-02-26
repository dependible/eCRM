'use client'

import { useEffect, useState, Suspense, lazy, memo } from 'react'
import { useSearchParams } from 'next/navigation'
import dynamic from 'next/dynamic'

// Core layout - always needed
import { AppShell } from '@/components/layout/app-shell'

// Dashboard components - needed for initial load
import { StatCards } from '@/components/dashboard/stat-cards'
import { HealthDistributionChart, StageDistributionChart } from '@/components/dashboard/charts'
import { RecentActivity, WorkerStats } from '@/components/dashboard/activity'
import { AlertList, AlertSummary } from '@/components/alerts/alert-list'
import { ConvertTable } from '@/components/converts/convert-table'
import { KanbanBoard } from '@/components/converts/kanban-board'
import { TaskList } from '@/components/shared/task-list'
import { HealthScoreGauge } from '@/components/health/health-score'

// UI components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'

// Icons
import { 
  Plus, Upload, Settings, Database, Tag, Heart, Bell, Users as UsersIcon, Sliders, Zap, Calendar, Brain, MessageSquare,
  FileText, Send, Activity, Globe, AlertTriangle, Phone, Trophy, Shield, UserPlus, Book
} from 'lucide-react'

// Store and types
import { useAppStore } from '@/store'
import type { ConvertStage } from '@prisma/client'

// Dynamic imports for heavy components - loaded only when needed
const ConvertDetail = dynamic(() => import('@/components/converts/convert-detail').then(mod => ({ default: mod.ConvertDetail })), {
  loading: () => <LoadingCard />,
  ssr: false
})

const ConvertForm = dynamic(() => import('@/components/converts/convert-form').then(mod => ({ default: mod.ConvertForm })), {
  loading: () => <LoadingCard />,
  ssr: false
})

const BulkImport = dynamic(() => import('@/components/converts/bulk-import').then(mod => ({ default: mod.BulkImport })), {
  loading: () => <LoadingCard />,
  ssr: false
})

const TaskCompletionForm = dynamic(() => import('@/components/tasks/task-completion-form').then(mod => ({ default: mod.TaskCompletionForm })), {
  loading: () => <LoadingCard />,
  ssr: false
})

// Settings components - lazy loaded
const SourceManagement = dynamic(() => import('@/components/settings/source-management').then(mod => ({ default: mod.SourceManagement })), { loading: () => <LoadingCard /> })
const TagManagement = dynamic(() => import('@/components/settings/tag-management').then(mod => ({ default: mod.TagManagement })), { loading: () => <LoadingCard /> })
const HealthConfig = dynamic(() => import('@/components/settings/health-config').then(mod => ({ default: mod.HealthConfig })), { loading: () => <LoadingCard /> })
const AlertRules = dynamic(() => import('@/components/settings/alert-rules').then(mod => ({ default: mod.AlertRules })), { loading: () => <LoadingCard /> })
const UserManagement = dynamic(() => import('@/components/settings/user-management').then(mod => ({ default: mod.UserManagement })), { loading: () => <LoadingCard /> })
const RoleManager = dynamic(() => import('@/components/settings/role-management').then(mod => ({ default: mod.RoleManager })), { loading: () => <LoadingSpinner /> })

// Bulk Entry - lazy loaded
const BulkConvertEntry = dynamic(() => import('@/components/entry/bulk-convert-entry').then(mod => ({ default: mod.BulkConvertEntry })), { loading: () => <LoadingSpinner /> })

// Sequence components - lazy loaded
const SequenceBuilder = dynamic(() => import('@/components/sequences/sequence-builder').then(mod => ({ default: mod.SequenceBuilder })), { loading: () => <LoadingSpinner /> })
const ServiceManager = dynamic(() => import('@/components/services/service-manager').then(mod => ({ default: mod.ServiceManager })), { loading: () => <LoadingSpinner /> })

// Growth modules - lazy loaded
const ClassManagement = dynamic(() => import('@/components/growth/class-management').then(mod => ({ default: mod.ClassManagement })), { loading: () => <LoadingSpinner /> })
const FellowshipManagement = dynamic(() => import('@/components/growth/fellowship-management').then(mod => ({ default: mod.FellowshipManagement })), { loading: () => <LoadingSpinner /> })
const MilestoneTracker = dynamic(() => import('@/components/growth/milestone-tracker').then(mod => ({ default: mod.MilestoneTracker })), { loading: () => <LoadingSpinner /> })

// Communication modules - lazy loaded
const MessageCenter = dynamic(() => import('@/components/communication/message-center').then(mod => ({ default: mod.MessageCenter })), { loading: () => <LoadingSpinner /> })
const TemplateManager = dynamic(() => import('@/components/communication/template-manager').then(mod => ({ default: mod.TemplateManager })), { loading: () => <LoadingSpinner /> })
const BulkMessaging = dynamic(() => import('@/components/communication/bulk-messaging').then(mod => ({ default: mod.BulkMessaging })), { loading: () => <LoadingSpinner /> })

// Task modules - lazy loaded
const TaskCalendar = dynamic(() => import('@/components/tasks/task-calendar').then(mod => ({ default: mod.TaskCalendar })), { loading: () => <LoadingSpinner /> })
const MyTasksDashboard = dynamic(() => import('@/components/tasks/my-tasks-dashboard').then(mod => ({ default: mod.MyTasksDashboard })), { loading: () => <LoadingSpinner /> })

// Gamification - lazy loaded
const GamificationDashboard = dynamic(() => import('@/components/gamification/gamification-dashboard').then(mod => ({ default: mod.GamificationDashboard })), { loading: () => <LoadingSpinner /> })

// Voice AI - lazy loaded
const CallScheduling = dynamic(() => import('@/components/voice/call-scheduling').then(mod => ({ default: mod.CallScheduling })), { loading: () => <LoadingSpinner /> })
const CallMonitoring = dynamic(() => import('@/components/voice/call-monitoring').then(mod => ({ default: mod.CallMonitoring })), { loading: () => <LoadingSpinner /> })
const VoiceConfig = dynamic(() => import('@/components/voice/voice-config').then(mod => ({ default: mod.VoiceConfig })), { loading: () => <LoadingSpinner /> })

// Analytics - lazy loaded
const RetentionFunnelDashboard = dynamic(() => import('@/components/analytics/retention-funnel').then(mod => ({ default: mod.RetentionFunnelDashboard })), { loading: () => <LoadingSpinner /> })
const SourceEffectivenessDashboard = dynamic(() => import('@/components/analytics/source-effectiveness').then(mod => ({ default: mod.SourceEffectivenessDashboard })), { loading: () => <LoadingSpinner /> })
const WorkerPerformanceDashboard = dynamic(() => import('@/components/analytics/worker-performance').then(mod => ({ default: mod.WorkerPerformanceDashboard })), { loading: () => <LoadingSpinner /> })
const CommunicationAnalyticsDashboard = dynamic(() => import('@/components/analytics/communication-analytics').then(mod => ({ default: mod.CommunicationAnalyticsDashboard })), { loading: () => <LoadingSpinner /> })

// AI Features - lazy loaded
const AIChatAssistant = dynamic(() => import('@/components/chatbot/ai-chat-assistant').then(mod => ({ default: mod.AIChatAssistant })), { loading: () => <LoadingSpinner /> })
const PersonalityProfiling = dynamic(() => import('@/components/ai/personality-profiling').then(mod => ({ default: mod.PersonalityProfiling })), { loading: () => <LoadingSpinner /> })
const WorkerMatchingEngine = dynamic(() => import('@/components/ai/worker-matching').then(mod => ({ default: mod.WorkerMatchingEngine })), { loading: () => <LoadingSpinner /> })
const AtRiskList = dynamic(() => import('@/components/ai/ai-insights').then(mod => ({ default: mod.AtRiskList })), { loading: () => <LoadingSpinner /> })

// Reports - lazy loaded
const ReportBuilder = dynamic(() => import('@/components/reports/report-builder').then(mod => ({ default: mod.ReportBuilder })), { loading: () => <LoadingSpinner /> })

// Optimization - lazy loaded
const PerformanceMonitoringDashboard = dynamic(() => import('@/components/optimization/performance-monitoring').then(mod => ({ default: mod.PerformanceMonitoringDashboard })), { loading: () => <LoadingSpinner /> })
const I18nManagement = dynamic(() => import('@/components/optimization/i18n-management').then(mod => ({ default: mod.I18nManagement })), { loading: () => <LoadingSpinner /> })

// Integrations - lazy loaded
const IntegrationHub = dynamic(() => import('@/components/integrations/integration-hub').then(mod => ({ default: mod.IntegrationHub })), { loading: () => <LoadingSpinner /> })

// Phase 8: Workflow - lazy loaded
const BulkActionPreview = dynamic(() => import('@/components/workflow/bulk-action-preview').then(mod => ({ default: mod.BulkActionPreview })), { loading: () => <LoadingSpinner /> })
const SequenceAnalyticsDashboard = dynamic(() => import('@/components/workflow/sequence-analytics').then(mod => ({ default: mod.SequenceAnalyticsDashboard })), { loading: () => <LoadingSpinner /> })
const SequenceRecommender = dynamic(() => import('@/components/workflow/sequence-recommender').then(mod => ({ default: mod.SequenceRecommender })), { loading: () => <LoadingSpinner /> })
const ABTestDashboard = dynamic(() => import('@/components/workflow/ab-test-dashboard').then(mod => ({ default: mod.ABTestDashboard })), { loading: () => <LoadingSpinner /> })
const SequenceOptimizationUI = dynamic(() => import('@/components/workflow/sequence-optimization-ui').then(mod => ({ default: mod.SequenceOptimizationUI })), { loading: () => <LoadingSpinner /> })
const SmartEnrollmentSettings = dynamic(() => import('@/components/workflow/smart-enrollment-settings').then(mod => ({ default: mod.SmartEnrollmentSettings })), { loading: () => <LoadingSpinner /> })
const AlertClusterView = dynamic(() => import('@/components/workflow/alert-cluster-view').then(mod => ({ default: mod.AlertClusterView })), { loading: () => <LoadingSpinner /> })
const InterventionSuggester = dynamic(() => import('@/components/workflow/intervention-suggester').then(mod => ({ default: mod.InterventionSuggester })), { loading: () => <LoadingSpinner /> })
const AlertFatigueSettings = dynamic(() => import('@/components/workflow/alert-fatigue-settings').then(mod => ({ default: mod.AlertFatigueSettings })), { loading: () => <LoadingSpinner /> })
const WorkflowTemplateLibrary = dynamic(() => import('@/components/workflow/workflow-template-library').then(mod => ({ default: mod.WorkflowTemplateLibrary })), { loading: () => <LoadingSpinner /> })
const ConditionalBranchBuilder = dynamic(() => import('@/components/workflow/conditional-branch-builder').then(mod => ({ default: mod.ConditionalBranchBuilder })), { loading: () => <LoadingSpinner /> })

// Phase 9: Realtime - lazy loaded
const ActivityStream = dynamic(() => import('@/components/realtime/activity-stream').then(mod => ({ default: mod.ActivityStream })), { loading: () => <LoadingSpinner /> })
const VoiceRecorder = dynamic(() => import('@/components/realtime/voice-recorder').then(mod => ({ default: mod.VoiceRecorder })), { loading: () => <LoadingSpinner /> })
const NotificationPreferences = dynamic(() => import('@/components/realtime/notification-preferences').then(mod => ({ default: mod.NotificationPreferences })), { loading: () => <LoadingSpinner /> })
const OfflineIndicator = dynamic(() => import('@/components/realtime/offline-indicator').then(mod => ({ default: mod.OfflineIndicator })), { loading: () => <LoadingSpinner /> })
const OfflineQueueViewer = dynamic(() => import('@/components/realtime/offline-indicator').then(mod => ({ default: mod.OfflineQueueViewer })), { loading: () => <LoadingSpinner /> })
const PresenceIndicator = dynamic(() => import('@/components/realtime/presence-panel').then(mod => ({ default: mod.PresenceIndicator })), { loading: () => <LoadingSpinner /> })
const PresencePanel = dynamic(() => import('@/components/realtime/presence-panel').then(mod => ({ default: mod.PresencePanel })), { loading: () => <LoadingSpinner /> })
const TranscriptionViewer = dynamic(() => import('@/components/realtime/transcription-viewer').then(mod => ({ default: mod.TranscriptionViewer })), { loading: () => <LoadingSpinner /> })

// Phase 10: Integration Ecosystem - lazy loaded
const IntegrationHubEnhanced = dynamic(() => import('@/components/integrations/integration-hub-enhanced').then(mod => ({ default: mod.IntegrationHubEnhanced })), { loading: () => <LoadingSpinner /> })
const WebhookManager = dynamic(() => import('@/components/integrations/webhook-manager').then(mod => ({ default: mod.WebhookManager })), { loading: () => <LoadingSpinner /> })
const FieldMappingBuilder = dynamic(() => import('@/components/integrations/field-mapping-builder').then(mod => ({ default: mod.FieldMappingBuilder })), { loading: () => <LoadingSpinner /> })
const ApiKeyManager = dynamic(() => import('@/components/integrations/api-key-manager').then(mod => ({ default: mod.ApiKeyManager })), { loading: () => <LoadingSpinner /> })
const DonationTracker = dynamic(() => import('@/components/integrations/donation-tracker').then(mod => ({ default: mod.DonationTracker })), { loading: () => <LoadingSpinner /> })
const VirtualVisitScheduler = dynamic(() => import('@/components/integrations/virtual-visit-scheduler').then(mod => ({ default: mod.VirtualVisitScheduler })), { loading: () => <LoadingSpinner /> })
const IntegrationLogs = dynamic(() => import('@/components/integrations/integration-logs').then(mod => ({ default: mod.IntegrationLogs })), { loading: () => <LoadingSpinner /> })
const RateLimitSettings = dynamic(() => import('@/components/integrations/rate-limit-settings').then(mod => ({ default: mod.RateLimitSettings })), { loading: () => <LoadingSpinner /> })
const SlackNotificationConfig = dynamic(() => import('@/components/integrations/slack-notification-config').then(mod => ({ default: mod.SlackNotificationConfig })), { loading: () => <LoadingSpinner /> })

// Playbooks - lazy loaded
const PlaybookBuilder = dynamic(() => import('@/components/playbooks/playbook-builder').then(mod => ({ default: mod.PlaybookBuilder })), { loading: () => <LoadingSpinner /> })
const PlaybookExecutionViewer = dynamic(() => import('@/components/playbooks/playbook-execution-viewer').then(mod => ({ default: mod.PlaybookExecutionViewer })), { loading: () => <LoadingSpinner /> })

// Member Submissions - lazy loaded
const MemberSubmissionForm = dynamic(() => import('@/components/submissions/member-submission-form').then(mod => ({ default: mod.MemberSubmissionForm })), { loading: () => <LoadingSpinner /> })
const MemberSubmissionQueue = dynamic(() => import('@/components/submissions/member-submission-queue').then(mod => ({ default: mod.MemberSubmissionQueue })), { loading: () => <LoadingSpinner /> })

// Loading components
function LoadingSpinner() {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  )
}

function LoadingCard() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-muted rounded w-1/4"></div>
          <div className="h-4 bg-muted rounded w-1/2"></div>
          <div className="h-4 bg-muted rounded w-3/4"></div>
        </div>
      </CardContent>
    </Card>
  )
}

// Types
interface DashboardData {
  totalConverts: number
  newThisWeek: number
  retentionRate: number
  atRiskCount: number
  pendingTasks: number
  overdueTasks: number
  stageDistribution: { stage: string; count: number }[]
  healthDistribution: { range: string; count: number; color: string }[]
  alertSummary: { severity: string; count: number }[]
  recentActivity: { id: string; type: string; message: string; createdAt: string }[]
  workerStats: { id: string; name: string; avatar?: string; assignedConverts: number; completedTasks: number; pendingTasks: number }[]
  sourceEffectiveness: { id: string; name: string; color: string; totalConverts: number; retentionRate: number; avgHealthScore: number }[]
}

interface Source {
  id: string
  name: string
  color: string
}

interface Convert {
  id: string
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  gender?: string | null
  dateOfBirth?: string | null
  address?: string | null
  city?: string | null
  sourceId?: string | null
  stage: ConvertStage
  healthScore: number
  notes?: string | null
  createdAt: string
  source?: { id: string; name: string; color: string } | null
  assignedWorker?: { id: string; name: string } | null
  tags?: { id: string; name: string; color: string }[]
  healthFactors?: {
    attendance: number
    communication: number
    classProgress: number
    fellowship: number
    milestones: number
    followUp: number
  } | null
}

interface AlertItem {
  id: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  status: string
  title: string
  message: string
  createdAt: string
  convert?: {
    id: string
    firstName: string
    lastName: string
    healthScore: number
    phone?: string | null
    email?: string | null
  } | null
  user?: { id: string; name: string } | null
}

interface TaskItem {
  id: string
  title: string
  description?: string | null
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  dueDate?: string | null
  completedAt?: string | null
  convert?: { id: string; firstName: string; lastName: string; healthScore: number } | null
  taskType?: { id: string; name: string; color: string } | null
  createdAt: string
}

export default function HomeContent() {
  const searchParams = useSearchParams()
  const view = searchParams.get('view') || 'dashboard'
  const { setUser } = useAppStore()
  
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [converts, setConverts] = useState<Convert[]>([])
  const [sources, setSources] = useState<Source[]>([])
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [loading, setLoading] = useState(true)
  const [currentClientId, setCurrentClientId] = useState<string>('')
  const [currentUserId, setCurrentUserId] = useState<string>('')

  // Convert detail/form state
  const [selectedConvertId, setSelectedConvertId] = useState<string | null>(null)
  const [showConvertDetail, setShowConvertDetail] = useState(false)
  const [showConvertForm, setShowConvertForm] = useState(false)
  const [editConvert, setEditConvert] = useState<Convert | null>(null)
  const [showBulkImport, setShowBulkImport] = useState(false)

  // Task completion state
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null)
  const [showTaskCompletion, setShowTaskCompletion] = useState(false)

  // Fetch initial session
  useEffect(() => {
    fetch('/api/auth/session')
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user)
          setCurrentClientId(data.user.clientId || '')
          setCurrentUserId(data.user.id || '')
        }
      })
  }, [setUser])

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [analyticsRes, convertsRes, alertsRes, tasksRes, sourcesRes] = await Promise.all([
          fetch('/api/analytics'),
          fetch('/api/converts'),
          fetch('/api/alerts'),
          fetch('/api/tasks'),
          fetch('/api/sources')
        ])

        const [analyticsData, convertsData, alertsData, tasksData, sourcesData] = await Promise.all([
          analyticsRes.json(),
          convertsRes.json(),
          alertsRes.json(),
          tasksRes.json(),
          sourcesRes.json()
        ])

        setDashboardData(analyticsData)
        setConverts(convertsData.converts || [])
        setAlerts(alertsData.alerts || [])
        setTasks(tasksData.tasks || [])
        setSources(sourcesData.sources || [])
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const refreshConverts = async () => {
    try {
      const convertsRes = await fetch('/api/converts')
      const convertsData = await convertsRes.json()
      setConverts(convertsData.converts || [])
    } catch (error) {
      console.error('Failed to refresh converts:', error)
    }
  }

  const refreshTasks = async () => {
    try {
      const tasksRes = await fetch('/api/tasks')
      const tasksData = await tasksRes.json()
      setTasks(tasksData.tasks || [])
    } catch (error) {
      console.error('Failed to refresh tasks:', error)
    }
  }

  const handleStageChange = async (convertId: string, newStage: ConvertStage) => {
    try {
      await fetch(`/api/converts/${convertId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: newStage })
      })
      refreshConverts()
    } catch (error) {
      console.error('Failed to update stage:', error)
    }
  }

  const handleAlertAcknowledge = async (id: string) => {
    try {
      await fetch(`/api/alerts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'acknowledged' })
      })
      setAlerts(alerts.map(a => a.id === id ? { ...a, status: 'acknowledged' } : a))
    } catch (error) {
      console.error('Failed to acknowledge alert:', error)
    }
  }

  const handleAlertResolve = async (id: string) => {
    try {
      await fetch(`/api/alerts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'resolved' })
      })
      setAlerts(alerts.filter(a => a.id !== id))
    } catch (error) {
      console.error('Failed to resolve alert:', error)
    }
  }

  const handleTaskComplete = async (id: string) => {
    const task = tasks.find(t => t.id === id)
    if (task) {
      setSelectedTask(task)
      setShowTaskCompletion(true)
    }
  }

  const handleSelectConvert = (id: string) => {
    setSelectedConvertId(id)
    setShowConvertDetail(true)
  }

  const handleEditConvert = (convert: Convert) => {
    setEditConvert(convert)
    setShowConvertDetail(false)
    setShowConvertForm(true)
  }

  const handleFormSuccess = () => {
    setShowConvertForm(false)
    setEditConvert(null)
    refreshConverts()
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const renderContent = () => {
    switch (view) {
      case 'converts':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Converts</h2>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowBulkImport(true)}>
                  <Upload className="h-4 w-4 mr-2" />
                  Import
                </Button>
                <Button onClick={() => { setEditConvert(null); setShowConvertForm(true); }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Convert
                </Button>
              </div>
            </div>
            <ConvertTable 
              converts={converts}
              onSelect={handleSelectConvert}
              onEdit={(id) => {
                const convert = converts.find(c => c.id === id)
                if (convert) handleEditConvert(convert)
              }}
            />
          </div>
        )
      
      case 'bulkentry':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <UserPlus className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Bulk Convert Entry</h2>
            </div>
            <BulkConvertEntry clientId={currentClientId} />
          </div>
        )
      
      case 'playbooks':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Book className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Playbooks</h2>
            </div>
            <Tabs defaultValue="library" className="space-y-6">
              <TabsList>
                <TabsTrigger value="library">Library</TabsTrigger>
                <TabsTrigger value="mytasks">My Tasks</TabsTrigger>
              </TabsList>
              <TabsContent value="library">
                <PlaybookBuilder clientId={currentClientId} />
              </TabsContent>
              <TabsContent value="mytasks">
                <PlaybookExecutionViewer clientId={currentClientId} userId={currentUserId} />
              </TabsContent>
            </Tabs>
          </div>
        )
      
      case 'kanban':
        return (
          <KanbanBoard 
            converts={converts}
            onStageChange={handleStageChange}
          />
        )
      
      case 'alerts':
        return (
          <div className="space-y-6">
            {dashboardData && <AlertSummary summary={dashboardData.alertSummary} />}
            <AlertList 
              alerts={alerts.filter(a => a.status === 'active')}
              onAcknowledge={handleAlertAcknowledge}
              onResolve={handleAlertResolve}
            />
          </div>
        )
      
      case 'tasks':
        return (
          <TaskList 
            tasks={tasks}
            onComplete={handleTaskComplete}
          />
        )
      
      case 'mytasks':
        return <MyTasksDashboard />
      
      case 'taskcalendar':
        return (
          <TaskCalendar 
            onTaskSelect={(task) => {
              setSelectedTask(task as any)
              setShowTaskCompletion(true)
            }}
          />
        )
      
      case 'health':
        return (
          <div className="space-y-6">
            {dashboardData && (
              <>
                <HealthDistributionChart data={dashboardData.healthDistribution} />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {converts.filter(c => c.healthScore < 60).slice(0, 8).map(convert => (
                    <Card 
                      key={convert.id} 
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => handleSelectConvert(convert.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <HealthScoreGauge score={convert.healthScore} size="sm" />
                          <div>
                            <p className="font-medium">{convert.firstName} {convert.lastName}</p>
                            <p className="text-xs text-muted-foreground">
                              {convert.source?.name || 'Unknown source'}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            )}
          </div>
        )
      
      case 'analytics':
        return (
          <div className="space-y-6">
            {dashboardData && (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <StageDistributionChart data={dashboardData.stageDistribution} />
                  <HealthDistributionChart data={dashboardData.healthDistribution} />
                </div>
                <WorkerStats workers={dashboardData.workerStats} />
              </>
            )}
          </div>
        )

      case 'sequences':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Zap className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Automation</h2>
            </div>
            <SequenceBuilder />
          </div>
        )

      case 'services':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Services & Attendance</h2>
            </div>
            <ServiceManager />
          </div>
        )

      case 'classes':
        return <ClassManagement />

      case 'fellowships':
        return <FellowshipManagement />

      case 'milestones':
        return <MilestoneTracker />

      case 'submissions':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <UserPlus className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Member Submissions</h2>
            </div>
            <Tabs defaultValue="pending" className="space-y-6">
              <TabsList>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="form">New Submission</TabsTrigger>
              </TabsList>
              <TabsContent value="pending">
                <Card>
                  <CardHeader>
                    <CardTitle>Pending Submissions</CardTitle>
                    <CardDescription>New convert submissions awaiting processing</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <MemberSubmissionQueue clientId={currentClientId} status="pending" />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="all">
                <Card>
                  <CardHeader>
                    <CardTitle>All Submissions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MemberSubmissionQueue clientId={currentClientId} />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="form">
                <MemberSubmissionForm clientId={currentClientId} />
              </TabsContent>
            </Tabs>
          </div>
        )

      case 'messages':
        return (
          <Tabs defaultValue="compose" className="space-y-6">
            <TabsList>
              <TabsTrigger value="compose" className="flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                Compose
              </TabsTrigger>
              <TabsTrigger value="templates" className="flex items-center gap-1">
                <FileText className="h-4 w-4" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="bulk" className="flex items-center gap-1">
                <Send className="h-4 w-4" />
                Bulk Send
              </TabsTrigger>
            </TabsList>
            <TabsContent value="compose">
              <MessageCenter />
            </TabsContent>
            <TabsContent value="templates">
              <TemplateManager />
            </TabsContent>
            <TabsContent value="bulk">
              <BulkMessaging />
            </TabsContent>
          </Tabs>
        )

      case 'voice':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Phone className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Voice AI</h2>
            </div>
            <Tabs defaultValue="schedule" className="space-y-6">
              <TabsList>
                <TabsTrigger value="schedule">Call Scheduling</TabsTrigger>
                <TabsTrigger value="config">Configuration</TabsTrigger>
              </TabsList>
              <TabsContent value="schedule">
                <CallScheduling />
              </TabsContent>
              <TabsContent value="config">
                <VoiceConfig />
              </TabsContent>
            </Tabs>
          </div>
        )

      case 'callmonitoring':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Activity className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Call Monitoring</h2>
            </div>
            <CallMonitoring />
          </div>
        )

      case 'ai':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Brain className="h-6 w-6" />
              <h2 className="text-2xl font-bold">AI Insights</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <AtRiskList />
              <Card>
                <CardHeader>
                  <CardTitle>Churn Prediction Overview</CardTitle>
                  <CardDescription>AI-powered retention analytics</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    The AI engine analyzes attendance patterns, communication frequency, health score trends, and engagement metrics to predict which converts are at risk of disengagement.
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg border">
                      <p className="text-2xl font-bold text-red-600">
                        {converts.filter(c => c.healthScore < 40).length}
                      </p>
                      <p className="text-sm text-muted-foreground">Critical Risk</p>
                    </div>
                    <div className="p-4 rounded-lg border">
                      <p className="text-2xl font-bold text-orange-600">
                        {converts.filter(c => c.healthScore >= 40 && c.healthScore < 60).length}
                      </p>
                      <p className="text-sm text-muted-foreground">High Risk</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )

      case 'chatbot':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Brain className="h-6 w-6" />
              <h2 className="text-2xl font-bold">AI Assistant</h2>
            </div>
            <AIChatAssistant />
          </div>
        )

      case 'personality':
        return <PersonalityProfiling />

      case 'matching':
        return <WorkerMatchingEngine />

      case 'funnel':
        return <RetentionFunnelDashboard />

      case 'sources':
        return <SourceEffectivenessDashboard />

      case 'workerperf':
        return <WorkerPerformanceDashboard />

      case 'commsanalytics':
        return <CommunicationAnalyticsDashboard />

      case 'reports':
        return <ReportBuilder />

      case 'performance':
        return <PerformanceMonitoringDashboard />

      case 'i18n':
        return <I18nManagement />

      case 'integrations':
        return <IntegrationHub />
      
      case 'achievements':
        return <GamificationDashboard />
      
      case 'bulkactions':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Zap className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Bulk Actions</h2>
            </div>
            <BulkActionPreview clientId={currentClientId} />
          </div>
        )
      
      case 'webhooks':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Globe className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Webhooks</h2>
            </div>
            <WebhookManager clientId={currentClientId} />
          </div>
        )
      
      case 'donations':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Trophy className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Donations</h2>
            </div>
            <DonationTracker clientId={currentClientId} />
          </div>
        )
      
      case 'notifications':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Bell className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Notification Preferences</h2>
            </div>
            <NotificationPreferences userId={currentUserId} clientId={currentClientId} />
          </div>
        )
      
      case 'activitystream':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Activity className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Activity Stream</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <ActivityStream clientId={currentClientId} />
              <VoiceRecorder clientId={currentClientId} />
            </div>
          </div>
        )
      
      case 'abtest':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Zap className="h-6 w-6" />
              <h2 className="text-2xl font-bold">A/B Testing</h2>
            </div>
            <ABTestDashboard sequenceId="default" />
          </div>
        )
      
      case 'optimization':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Brain className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Sequence Optimization</h2>
            </div>
            <SequenceOptimizationUI sequenceId="default" />
          </div>
        )
      
      case 'smartenroll':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Zap className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Smart Enrollment</h2>
            </div>
            <SmartEnrollmentSettings clientId={currentClientId} />
          </div>
        )
      
      case 'alertclusters':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Alert Clusters</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <AlertClusterView clientId={currentClientId} />
              <InterventionSuggester alertId="default" />
            </div>
          </div>
        )
      
      case 'alertfatigue':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Bell className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Alert Fatigue Prevention</h2>
            </div>
            <AlertFatigueSettings clientId={currentClientId} userId={currentUserId} />
          </div>
        )
      
      case 'templates':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <FileText className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Workflow Templates</h2>
            </div>
            <WorkflowTemplateLibrary clientId={currentClientId} />
          </div>
        )
      
      case 'branchbuilder':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Zap className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Conditional Branch Builder</h2>
            </div>
            <ConditionalBranchBuilder />
          </div>
        )
      
      case 'offline':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Activity className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Offline Status</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <OfflineQueueViewer />
              <PresencePanel clientId={currentClientId} />
            </div>
            <OfflineIndicator />
          </div>
        )
      
      case 'transcription':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <FileText className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Voice Transcription</h2>
            </div>
            <TranscriptionViewer voiceNoteId="default" />
          </div>
        )
      
      case 'fieldmapping':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Settings className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Field Mapping</h2>
            </div>
            <FieldMappingBuilder 
              integrationId="default"
              sourceFields={['first_name', 'last_name', 'email', 'phone']}
              targetFields={['firstName', 'lastName', 'email', 'phone']}
            />
          </div>
        )
      
      case 'apikeys':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Settings className="h-6 w-6" />
              <h2 className="text-2xl font-bold">API Keys</h2>
            </div>
            <ApiKeyManager clientId={currentClientId} />
          </div>
        )
      
      case 'integrationenhanced':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Globe className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Integration Hub</h2>
            </div>
            <IntegrationHubEnhanced clientId={currentClientId} />
          </div>
        )

      case 'virtualvisits':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Phone className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Virtual Visits</h2>
            </div>
            <VirtualVisitScheduler clientId={currentClientId} />
          </div>
        )
      
      case 'integrationlogs':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Activity className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Integration Logs</h2>
            </div>
            <IntegrationLogs clientId={currentClientId} />
          </div>
        )
      
      case 'ratelimits':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Sliders className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Rate Limits</h2>
            </div>
            <RateLimitSettings clientId={currentClientId} />
          </div>
        )
      
      case 'slackconfig':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Slack Integration</h2>
            </div>
            <SlackNotificationConfig clientId={currentClientId} />
          </div>
        )

      case 'rbac':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Roles & Permissions</h2>
            </div>
            <RoleManager clientId={currentClientId} />
          </div>
        )

      case 'settings':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Settings className="h-6 w-6" />
              <h2 className="text-2xl font-bold">Settings</h2>
            </div>
            
            <Tabs defaultValue="sources" className="space-y-6">
              <TabsList className="grid grid-cols-6 w-full max-w-2xl">
                <TabsTrigger value="sources" className="flex items-center gap-1">
                  <Database className="h-4 w-4" />
                  <span className="hidden sm:inline">Sources</span>
                </TabsTrigger>
                <TabsTrigger value="tags" className="flex items-center gap-1">
                  <Tag className="h-4 w-4" />
                  <span className="hidden sm:inline">Tags</span>
                </TabsTrigger>
                <TabsTrigger value="health" className="flex items-center gap-1">
                  <Heart className="h-4 w-4" />
                  <span className="hidden sm:inline">Health</span>
                </TabsTrigger>
                <TabsTrigger value="alerts" className="flex items-center gap-1">
                  <Bell className="h-4 w-4" />
                  <span className="hidden sm:inline">Alerts</span>
                </TabsTrigger>
                <TabsTrigger value="users" className="flex items-center gap-1">
                  <UsersIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">Users</span>
                </TabsTrigger>
                <TabsTrigger value="general" className="flex items-center gap-1">
                  <Sliders className="h-4 w-4" />
                  <span className="hidden sm:inline">General</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="sources">
                <SourceManagement />
              </TabsContent>

              <TabsContent value="tags">
                <TagManagement />
              </TabsContent>

              <TabsContent value="health">
                <HealthConfig />
              </TabsContent>

              <TabsContent value="alerts">
                <AlertRules />
              </TabsContent>

              <TabsContent value="users">
                <UserManagement />
              </TabsContent>

              <TabsContent value="general">
                <Card>
                  <CardHeader>
                    <CardTitle>General Settings</CardTitle>
                    <CardDescription>Configure general application settings</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground">
                      General settings like church profile, notification preferences, and integrations will be available here.
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )
      
      default:
        return (
          <div className="space-y-6">
            {dashboardData && (
              <>
                <StatCards stats={dashboardData} />
                
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-2 space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <StageDistributionChart data={dashboardData.stageDistribution} />
                      <HealthDistributionChart data={dashboardData.healthDistribution} />
                    </div>
                    
                    <RecentActivity activities={dashboardData.recentActivity} />
                  </div>
                  
                  <div className="space-y-6">
                    <AlertSummary summary={dashboardData.alertSummary} />
                    <WorkerStats workers={dashboardData.workerStats} />
                  </div>
                </div>
                
                <div className="grid gap-6 lg:grid-cols-2">
                  <AlertList 
                    alerts={alerts.filter(a => a.status === 'active').slice(0, 5)}
                    onAcknowledge={handleAlertAcknowledge}
                    onResolve={handleAlertResolve}
                  />
                  <TaskList 
                    tasks={tasks.filter(t => t.status !== 'completed').slice(0, 10)}
                    onComplete={handleTaskComplete}
                  />
                </div>
              </>
            )}
          </div>
        )
    }
  }

  return (
    <AppShell>
      {renderContent()}

      {/* Convert Detail Sheet */}
      {showConvertDetail && (
        <ConvertDetail
          convertId={selectedConvertId}
          open={showConvertDetail}
          onOpenChange={setShowConvertDetail}
          onEdit={handleEditConvert}
          onUpdated={refreshConverts}
        />
      )}

      {/* Convert Form Dialog */}
      {showConvertForm && (
        <ConvertForm
          open={showConvertForm}
          onOpenChange={setShowConvertForm}
          convert={editConvert}
          sources={sources}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* Task Completion Form */}
      {showTaskCompletion && (
        <TaskCompletionForm
          task={selectedTask as any}
          open={showTaskCompletion}
          onOpenChange={setShowTaskCompletion}
          onComplete={() => {
            refreshTasks()
            setShowTaskCompletion(false)
          }}
        />
      )}

      {/* Bulk Import Dialog */}
      {showBulkImport && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-auto bg-background rounded-lg">
            <BulkImport />
            <div className="flex justify-end p-4">
              <Button variant="outline" onClick={() => setShowBulkImport(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
