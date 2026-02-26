import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const clientId = user.clientId
    const now = new Date()
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    // Run all queries in parallel for better performance
    const [
      totalConverts,
      newThisWeek,
      establishedCount,
      atRiskCount,
      pendingTasks,
      overdueTasks,
      stageDistributionRaw,
      healthDistributionRaw,
      alertSummaryRaw,
      recentActivityRaw,
      workers,
      sources
    ] = await Promise.all([
      // Total converts
      db.convert.count({ where: { clientId } }),
      
      // New this week
      db.convert.count({ where: { clientId, createdAt: { gte: weekAgo } } }),
      
      // Established converts (for retention rate)
      db.convert.count({ where: { clientId, stage: 'established' } }),
      
      // At risk count (health score < 60)
      db.convert.count({ where: { clientId, healthScore: { lt: 60 } } }),
      
      // Pending tasks
      db.task.count({ 
        where: { 
          clientId, 
          status: 'pending',
          userId: user.id
        } 
      }),
      
      // Overdue tasks
      db.task.count({ 
        where: { 
          clientId, 
          status: 'pending',
          dueDate: { lt: now },
          userId: user.id
        } 
      }),
      
      // Stage distribution
      db.convert.groupBy({
        by: ['stage'],
        where: { clientId },
        _count: { id: true }
      }),
      
      // Health distribution - get all converts' health scores
      db.convert.findMany({
        where: { clientId },
        select: { healthScore: true }
      }),
      
      // Alert summary
      db.alert.groupBy({
        by: ['severity'],
        where: { clientId, status: 'active' },
        _count: { id: true }
      }),
      
      // Recent activity from interactions
      db.interaction.findMany({
        where: { clientId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          channel: true,
          direction: true,
          createdAt: true,
          user: { select: { name: true } },
          convert: { select: { firstName: true, lastName: true } }
        }
      }),
      
      // Worker stats
      db.user.findMany({
        where: { clientId, isActive: true },
        select: {
          id: true,
          name: true,
          avatar: true,
          _count: {
            select: {
              assignedConverts: true,
              tasks: { where: { status: 'completed' } }
            }
          },
          tasks: {
            where: { status: 'pending' },
            select: { id: true }
          }
        }
      }),
      
      // Source effectiveness
      db.convertSource.findMany({
        where: { clientId },
        select: {
          id: true,
          name: true,
          color: true,
          converts: {
            select: {
              healthScore: true,
              stage: true
            }
          }
        }
      })
    ])

    // Calculate retention rate
    const retentionRate = totalConverts > 0 ? Math.round((establishedCount / totalConverts) * 100) : 0

    // Format stage distribution
    const stageDistribution = stageDistributionRaw.map(s => ({
      stage: s.stage.replace(/_/g, ' '),
      count: s._count.id
    }))

    // Calculate health distribution
    const healthRanges = [
      { range: 'Critical (0-39)', min: 0, max: 39, color: '#EF4444' },
      { range: 'At Risk (40-59)', min: 40, max: 59, color: '#F59E0B' },
      { range: 'Healthy (60-79)', min: 60, max: 79, color: '#3B82F6' },
      { range: 'Thriving (80-100)', min: 80, max: 100, color: '#22C55E' }
    ]

    const healthDistribution = healthRanges.map(({ range, min, max, color }) => ({
      range,
      color,
      count: healthDistributionRaw.filter(c => c.healthScore >= min && c.healthScore <= max).length
    }))

    // Format alert summary
    const alertSummary = alertSummaryRaw.map(a => ({
      severity: a.severity,
      count: a._count.id
    }))

    // Format recent activity
    const recentActivity = recentActivityRaw.map(i => ({
      id: i.id,
      type: i.channel,
      message: `${i.direction === 'outbound' ? 'Sent' : 'Received'} ${i.channel} ${i.convert ? `to ${i.convert.firstName} ${i.convert.lastName}` : ''}`,
      createdAt: i.createdAt.toISOString()
    }))

    // Format worker stats
    const workerStats = workers.map(w => ({
      id: w.id,
      name: w.name,
      avatar: w.avatar,
      assignedConverts: w._count.assignedConverts,
      completedTasks: w._count.tasks,
      pendingTasks: w.tasks.length
    }))

    // Format source effectiveness
    const sourceEffectiveness = sources.map(s => {
      const totalConvertsInSource = s.converts.length
      const establishedInSource = s.converts.filter(c => c.stage === 'established').length
      const avgHealth = totalConvertsInSource > 0
        ? Math.round(s.converts.reduce((acc, c) => acc + c.healthScore, 0) / totalConvertsInSource)
        : 0

      return {
        id: s.id,
        name: s.name,
        color: s.color,
        totalConverts: totalConvertsInSource,
        retentionRate: totalConvertsInSource > 0 ? Math.round((establishedInSource / totalConvertsInSource) * 100) : 0,
        avgHealthScore: avgHealth
      }
    })

    // Return data in the exact format the frontend expects
    return NextResponse.json({
      totalConverts,
      newThisWeek,
      retentionRate,
      atRiskCount,
      pendingTasks,
      overdueTasks,
      stageDistribution,
      healthDistribution,
      alertSummary,
      recentActivity,
      workerStats,
      sourceEffectiveness
    })
  } catch (error) {
    console.error('Analytics API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
