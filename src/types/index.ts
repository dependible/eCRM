export type { Convert, User, Alert, Task, Client, HealthScore, Interaction, ConvertSource, ConvertTag, TaskType } from '@prisma/client'

import { ConvertStage, DecisionType, AlertSeverity, AlertStatus, TaskStatus, TaskPriority, InteractionChannel, InteractionDirection } from '@prisma/client'

export type { ConvertStage, DecisionType, AlertSeverity, AlertStatus, TaskStatus, TaskPriority, InteractionChannel, InteractionDirection }

export interface HealthFactors {
  attendance: number
  communication: number
  classProgress: number
  fellowship: number
  milestones: number
  followUp: number
}

export interface ConvertWithRelations {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string | null
  gender: string | null
  stage: ConvertStage
  healthScore: number
  churnRisk: number
  source?: { id: string; name: string; color: string } | null
  assignedWorker?: { id: string; name: string } | null
  tags?: { id: string; name: string; color: string }[]
  healthScores?: { score: number; factors: string; computedAt: Date }[]
}

export interface DashboardStats {
  totalConverts: number
  newThisWeek: number
  retentionRate: number
  atRiskCount: number
  stageDistribution: { stage: string; count: number }[]
  healthDistribution: { range: string; count: number; color: string }[]
  recentActivity: { id: string; type: string; message: string; createdAt: Date }[]
  alertSummary: { severity: string; count: number }[]
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: string
  avatar?: string | null
  clientId: string
  client?: { name: string; slug: string }
}

export const STAGE_LABELS: Record<ConvertStage, string> = {
  new: 'New',
  in_follow_up: 'In Follow-Up',
  in_classes: 'In Classes',
  in_department: 'In Department',
  in_fellowship: 'In Fellowship',
  established: 'Established',
  inactive: 'Inactive',
  transferred: 'Transferred'
}

export const STAGE_COLORS: Record<ConvertStage, string> = {
  new: 'bg-blue-500',
  in_follow_up: 'bg-yellow-500',
  in_classes: 'bg-purple-500',
  in_department: 'bg-indigo-500',
  in_fellowship: 'bg-teal-500',
  established: 'bg-green-500',
  inactive: 'bg-gray-500',
  transferred: 'bg-orange-500'
}

export const SEVERITY_COLORS: Record<AlertSeverity, string> = {
  low: 'bg-blue-100 text-blue-800 border-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  critical: 'bg-red-100 text-red-800 border-red-200'
}

export const HEALTH_COLORS = {
  critical: { bg: 'bg-red-500', text: 'text-red-600', light: 'bg-red-100' },
  atRisk: { bg: 'bg-orange-500', text: 'text-orange-600', light: 'bg-orange-100' },
  attention: { bg: 'bg-yellow-500', text: 'text-yellow-600', light: 'bg-yellow-100' },
  healthy: { bg: 'bg-green-500', text: 'text-green-600', light: 'bg-green-100' }
}

export function getHealthCategory(score: number): keyof typeof HEALTH_COLORS {
  if (score < 40) return 'critical'
  if (score < 60) return 'atRisk'
  if (score < 80) return 'attention'
  return 'healthy'
}
