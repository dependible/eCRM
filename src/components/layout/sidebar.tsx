'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAppStore } from '@/store'
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  CheckSquare,
  MessageSquare,
  Calendar,
  Settings,
  ChevronLeft,
  ChevronRight,
  Church,
  Heart,
  BookOpen,
  BarChart3,
  Zap,
  Brain,
  Home,
  Trophy,
  GraduationCap,
  Phone,
  FileText,
  Target,
  Sparkles,
  PieChart,
  Activity,
  Globe,
  Plug,
  Gauge,
  Shield,
  Sliders,
  Bell,
  UserPlus,
  Book,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, category: 'main' },
  { name: 'Converts', href: '/?view=converts', icon: Users, category: 'main' },
  { name: 'Bulk Entry', href: '/?view=bulkentry', icon: UserPlus, category: 'main' },
  { name: 'Member Submissions', href: '/?view=submissions', icon: Heart, category: 'main' },
  { name: 'Kanban Board', href: '/?view=kanban', icon: BookOpen, category: 'main' },
  { name: 'Alerts', href: '/?view=alerts', icon: AlertTriangle, category: 'main' },
  { name: 'My Tasks', href: '/?view=mytasks', icon: CheckSquare, category: 'main' },
  { name: 'Task Calendar', href: '/?view=taskcalendar', icon: Calendar, category: 'main' },
  { name: 'Health Scores', href: '/?view=health', icon: Heart, category: 'main' },
  { name: 'Sequences', href: '/?view=sequences', icon: Zap, category: 'engagement' },
  { name: 'Playbooks', href: '/?view=playbooks', icon: Book, category: 'engagement' },
  { name: 'Services', href: '/?view=services', icon: Calendar, category: 'growth' },
  { name: 'Classes', href: '/?view=classes', icon: GraduationCap, category: 'growth' },
  { name: 'Fellowships', href: '/?view=fellowships', icon: Home, category: 'growth' },
  { name: 'Milestones', href: '/?view=milestones', icon: Trophy, category: 'growth' },
  { name: 'Messages', href: '/?view=messages', icon: MessageSquare, category: 'communication' },
  { name: 'Voice AI', href: '/?view=voice', icon: Phone, category: 'communication' },
  { name: 'Call Monitoring', href: '/?view=callmonitoring', icon: Activity, category: 'communication' },
  { name: 'AI Insights', href: '/?view=ai', icon: Brain, category: 'ai' },
  { name: 'AI Assistant', href: '/?view=chatbot', icon: Sparkles, category: 'ai' },
  { name: 'Personality Profiles', href: '/?view=personality', icon: Users, category: 'ai' },
  { name: 'Worker Matching', href: '/?view=matching', icon: Target, category: 'ai' },
  { name: 'Analytics', href: '/?view=analytics', icon: BarChart3, category: 'analytics' },
  { name: 'Retention Funnel', href: '/?view=funnel', icon: PieChart, category: 'analytics' },
  { name: 'Source Effectiveness', href: '/?view=sources', icon: BarChart3, category: 'analytics' },
  { name: 'Worker Performance', href: '/?view=workerperf', icon: Users, category: 'analytics' },
  { name: 'Communication Analytics', href: '/?view=commsanalytics', icon: MessageSquare, category: 'analytics' },
  { name: 'Reports', href: '/?view=reports', icon: FileText, category: 'analytics' },
  { name: 'Performance', href: '/?view=performance', icon: Gauge, category: 'system' },
  { name: 'Languages', href: '/?view=i18n', icon: Globe, category: 'system' },
  { name: 'Integrations', href: '/?view=integrations', icon: Plug, category: 'system' },
  { name: 'Achievements', href: '/?view=achievements', icon: Trophy, category: 'gamification' },
  { name: 'Roles & Permissions', href: '/?view=rbac', icon: Shield, category: 'admin' },
  { name: 'Settings', href: '/?view=settings', icon: Settings, category: 'settings' },
]

const categoryLabels: Record<string, string> = {
  main: 'Main',
  engagement: 'Engagement',
  growth: 'Spiritual Growth',
  communication: 'Communication',
  ai: 'AI Features',
  analytics: 'Analytics',
  system: 'System',
  gamification: 'Gamification',
  admin: 'Administration',
  settings: 'Settings',
}

export function Sidebar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { sidebarCollapsed, toggleSidebar } = useAppStore()
  
  const currentView = searchParams.get('view') || 'dashboard'

  // Group navigation by category
  const groupedNavigation = navigation.reduce((acc, item) => {
    const category = item.category || 'main'
    if (!acc[category]) acc[category] = []
    acc[category].push(item)
    return acc
  }, {} as Record<string, typeof navigation>)

  const categoryOrder = ['main', 'engagement', 'growth', 'communication', 'ai', 'analytics', 'system', 'gamification', 'admin', 'settings']

  return (
    <aside
      className={cn(
        'flex flex-col border-r bg-card transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        {!sidebarCollapsed && (
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Church className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg">Dependify</span>
          </Link>
        )}
        {sidebarCollapsed && (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground mx-auto">
            <Church className="h-5 w-5" />
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-2 overflow-y-auto">
        <TooltipProvider delayDuration={0}>
          {categoryOrder.map((category) => {
            const items = groupedNavigation[category]
            if (!items) return null
            
            return (
              <div key={category} className="mb-2">
                {!sidebarCollapsed && category !== 'main' && (
                  <p className="px-3 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {categoryLabels[category]}
                  </p>
                )}
                {items.map((item) => {
                  const itemView = item.href.includes('view=') 
                    ? new URLSearchParams(item.href.split('?')[1]).get('view')
                    : 'dashboard'
                  const isActive = currentView === itemView
                  
                  return sidebarCollapsed ? (
                    <Tooltip key={item.name}>
                      <TooltipTrigger asChild>
                        <Link
                          href={item.href}
                          className={cn(
                            'flex h-10 w-10 items-center justify-center rounded-lg mx-auto transition-colors',
                            isActive
                              ? 'bg-primary text-primary-foreground'
                              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                          )}
                        >
                          <item.icon className="h-5 w-5" />
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right">
                        {item.name}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  )
                })}
              </div>
            )
          })}
        </TooltipProvider>
      </nav>

      {/* Collapse Button */}
      <div className="border-t p-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className="w-full justify-center"
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>
    </aside>
  )
}
