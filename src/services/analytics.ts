// Analytics Aggregation Service

import { db } from '@/lib/db'
import { Prisma } from '@prisma/client'

export interface AnalyticsOverview {
  totalConverts: number
  newThisWeek: number
  newThisMonth: number
  retentionRate: number
  avgHealthScore: number
  activeSequences: number
  pendingTasks: number
  criticalAlerts: number
}

export interface RetentionFunnel {
  stage: string
  count: number
  percentage: number
  dropoffFromPrevious: number
}

export interface SourceAnalytics {
  id: string
  name: string
  color: string
  totalConverts: number
  retentionRate: number
  avgHealthScore: number
  conversionToMember: number
}

export interface WorkerPerformance {
  id: string
  name: string
  avatar?: string | null
  assignedConverts: number
  completedTasks: number
  pendingTasks: number
  avgResponseTime: number
  healthImprovement: number
  points: number
}

export interface CommunicationAnalytics {
  channel: string
  sent: number
  delivered: number
  opened: number
  responded: number
  deliveryRate: number
  responseRate: number
}

export class AnalyticsService {
  // Get overall analytics overview
  static async getOverview(clientId: string): Promise<AnalyticsOverview> {
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const [
      totalConverts,
      newThisWeek,
      newThisMonth,
      establishedCount,
      avgHealth,
      activeSequences,
      pendingTasks,
      criticalAlerts
    ] = await Promise.all([
      db.convert.count({ where: { clientId } }),
      db.convert.count({ where: { clientId, createdAt: { gte: weekAgo } } }),
      db.convert.count({ where: { clientId, createdAt: { gte: monthAgo } } }),
      db.convert.count({ where: { clientId, stage: 'established' } }),
      db.convert.aggregate({
        where: { clientId },
        _avg: { healthScore: true }
      }),
      db.sequence.count({ where: { clientId, isActive: true } }),
      db.task.count({ where: { clientId, status: 'pending' } }),
      db.alert.count({ where: { clientId, status: 'active', severity: 'critical' } })
    ])

    const retentionRate = totalConverts > 0 ? Math.round((establishedCount / totalConverts) * 100) : 0

    return {
      totalConverts,
      newThisWeek,
      newThisMonth,
      retentionRate,
      avgHealthScore: Math.round(avgHealth._avg.healthScore || 0),
      activeSequences,
      pendingTasks,
      criticalAlerts
    }
  }

  // Get retention funnel by stages
  static async getRetentionFunnel(clientId: string): Promise<RetentionFunnel[]> {
    const stages = ['new', 'in_follow_up', 'in_classes', 'in_department', 'in_fellowship', 'established', 'inactive', 'transferred']
    
    const stageCounts = await db.convert.groupBy({
      by: ['stage'],
      where: { clientId },
      _count: { id: true }
    })

    const total = stageCounts.reduce((acc, s) => acc + s._count.id, 0)
    const stageMap = new Map(stageCounts.map(s => [s.stage, s._count.id]))

    let previousCount = total
    return stages.map((stage, index) => {
      const count = stageMap.get(stage as any) || 0
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0
      const dropoff = index > 0 && previousCount > 0 
        ? Math.round(((previousCount - count) / previousCount) * 100) 
        : 0
      
      previousCount = count

      return {
        stage: stage.replace('_', ' '),
        count,
        percentage,
        dropoffFromPrevious: dropoff
      }
    })
  }

  // Get source effectiveness analytics
  static async getSourceAnalytics(clientId: string): Promise<SourceAnalytics[]> {
    const sources = await db.convertSource.findMany({
      where: { clientId },
      include: {
        converts: {
          select: {
            healthScore: true,
            stage: true
          }
        }
      }
    })

    return sources.map(source => {
      const totalConverts = source.converts.length
      const establishedCount = source.converts.filter(c => c.stage === 'established').length
      const avgHealth = totalConverts > 0
        ? source.converts.reduce((acc, c) => acc + c.healthScore, 0) / totalConverts
        : 0

      return {
        id: source.id,
        name: source.name,
        color: source.color,
        totalConverts,
        retentionRate: totalConverts > 0 ? Math.round((establishedCount / totalConverts) * 100) : 0,
        avgHealthScore: Math.round(avgHealth),
        conversionToMember: totalConverts > 0 ? Math.round((establishedCount / totalConverts) * 100) : 0
      }
    }).sort((a, b) => b.totalConverts - a.totalConverts)
  }

  // Get worker performance metrics
  static async getWorkerPerformance(clientId: string): Promise<WorkerPerformance[]> {
    const users = await db.user.findMany({
      where: { 
        clientId,
        isActive: true 
      },
      include: {
        assignedConverts: { select: { id: true, healthScore: true } },
        tasks: { 
          select: { 
            status: true, 
            createdAt: true,
            completedAt: true 
          } 
        }
      }
    })

    return users.map(user => {
      const completedTasks = user.tasks.filter(t => t.status === 'completed').length
      const pendingTasks = user.tasks.filter(t => t.status === 'pending').length

      return {
        id: user.id,
        name: user.name,
        avatar: user.avatar,
        assignedConverts: user.assignedConverts.length,
        completedTasks,
        pendingTasks,
        avgResponseTime: 0, // Would calculate from interactions
        healthImprovement: 0, // Would track health score changes
        points: completedTasks * 10 // Simple points calculation
      }
    }).sort((a, b) => b.points - a.points)
  }

  // Get communication analytics
  static async getCommunicationAnalytics(
    clientId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<CommunicationAnalytics[]> {
    const interactions = await db.interaction.groupBy({
      by: ['channel'],
      where: {
        clientId,
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      _count: { id: true }
    })

    const channels = ['sms', 'whatsapp', 'email', 'call', 'visit']
    
    return channels.map(channel => {
      const data = interactions.find(i => i.channel === channel)
      const sent = data?._count.id || 0
      
      return {
        channel,
        sent,
        delivered: sent, // Would track actual delivery
        opened: Math.round(sent * 0.8), // Placeholder
        responded: Math.round(sent * 0.3), // Placeholder
        deliveryRate: 100,
        responseRate: sent > 0 ? Math.round((sent * 0.3 / sent) * 100) : 0
      }
    })
  }

  // Get health score distribution
  static async getHealthDistribution(clientId: string): Promise<{ range: string; count: number; color: string }[]> {
    const converts = await db.convert.findMany({
      where: { clientId },
      select: { healthScore: true }
    })

    const ranges = [
      { range: 'Critical (0-39)', min: 0, max: 39, color: '#EF4444' },
      { range: 'At Risk (40-59)', min: 40, max: 59, color: '#F59E0B' },
      { range: 'Healthy (60-79)', min: 60, max: 79, color: '#3B82F6' },
      { range: 'Thriving (80-100)', min: 80, max: 100, color: '#22C55E' }
    ]

    return ranges.map(({ range, min, max, color }) => ({
      range,
      count: converts.filter(c => c.healthScore >= min && c.healthScore <= max).length,
      color
    }))
  }

  // Get churn prediction summary
  static async getChurnPrediction(clientId: string): Promise<{
    highRisk: number
    mediumRisk: number
    lowRisk: number
    atRiskConverts: { id: string; name: string; churnRisk: number; factors: string[] }[]
  }> {
    const converts = await db.convert.findMany({
      where: { clientId, stage: { notIn: ['inactive', 'transferred'] } },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        healthScore: true,
        churnRisk: true,
        stage: true,
        assignedWorkerId: true,
        interactions: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    // Simple churn risk calculation based on health score
    const withRisk = converts.map(c => ({
      ...c,
      calculatedRisk: c.churnRisk || (c.healthScore < 40 ? 0.8 : c.healthScore < 60 ? 0.5 : 0.2)
    }))

    return {
      highRisk: withRisk.filter(c => c.calculatedRisk > 0.6).length,
      mediumRisk: withRisk.filter(c => c.calculatedRisk >= 0.3 && c.calculatedRisk <= 0.6).length,
      lowRisk: withRisk.filter(c => c.calculatedRisk < 0.3).length,
      atRiskConverts: withRisk
        .filter(c => c.calculatedRisk > 0.5)
        .sort((a, b) => b.calculatedRisk - a.calculatedRisk)
        .slice(0, 10)
        .map(c => ({
          id: c.id,
          name: `${c.firstName} ${c.lastName}`,
          churnRisk: c.calculatedRisk,
          factors: ['Low health score', 'Recent inactivity']
        }))
    }
  }

  // Get trend data for charts
  static async getTrendData(
    clientId: string,
    metric: string,
    period: 'week' | 'month' | 'quarter'
  ): Promise<{ date: string; value: number }[]> {
    const days = period === 'week' ? 7 : period === 'month' ? 30 : 90
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Placeholder trend data
    return Array.from({ length: days }, (_, i) => {
      const date = new Date(startDate)
      date.setDate(date.getDate() + i)
      return {
        date: date.toISOString().split('T')[0],
        value: Math.floor(Math.random() * 10) + 5
      }
    })
  }
}
