import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/sequences/[id]/analytics - Get sequence analytics
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get('days') || '7')
    
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Get the sequence
    const sequence = await db.sequence.findUnique({
      where: { id },
      include: {
        steps: { orderBy: { order: 'asc' } },
        variants: true
      }
    })

    if (!sequence) {
      return NextResponse.json({ error: 'Sequence not found' }, { status: 404 })
    }

    // Get enrollments for the time period
    const enrollments = await db.sequenceEnrollment.findMany({
      where: {
        sequenceId: id,
        enrolledAt: { gte: startDate }
      },
      include: {
        executions: true
      }
    })

    // Get analytics records
    const analytics = await db.sequenceAnalytics.findMany({
      where: {
        sequenceId: id,
        date: { gte: startDate }
      },
      orderBy: { date: 'asc' }
    })

    // Calculate metrics
    const totalEnrollments = enrollments.length
    const completedEnrollments = enrollments.filter(e => e.status === 'completed').length
    const activeEnrollments = enrollments.filter(e => e.status === 'active').length
    const cancelledEnrollments = enrollments.filter(e => e.status === 'cancelled').length
    
    const completionRate = totalEnrollments > 0 
      ? Math.round((completedEnrollments / totalEnrollments) * 100) 
      : 0

    // Calculate daily enrollment trend
    const dailyEnrollments: Record<string, number> = {}
    enrollments.forEach(e => {
      const dateKey = e.enrolledAt.toISOString().split('T')[0]
      dailyEnrollments[dateKey] = (dailyEnrollments[dateKey] || 0) + 1
    })

    // Step metrics
    const stepMetrics = sequence.steps.map(step => {
      const stepExecutions = enrollments.flatMap(e => e.executions).filter(ex => ex.stepId === step.id)
      const completed = stepExecutions.filter(ex => ex.status === 'completed').length
      const failed = stepExecutions.filter(ex => ex.status === 'failed').length
      
      return {
        stepId: step.id,
        stepOrder: step.order,
        stepType: step.type,
        totalExecutions: stepExecutions.length,
        completed,
        failed,
        successRate: stepExecutions.length > 0 
          ? Math.round((completed / stepExecutions.length) * 100) 
          : 0
      }
    })

    // Variant comparison if A/B testing is enabled
    const variantComparison = sequence.variants.length > 0 
      ? await Promise.all(sequence.variants.map(async variant => {
          const variantExecutions = await db.sequenceExecution.count({
            where: { variantId: variant.id }
          })
          const variantCompletions = await db.sequenceExecution.count({
            where: { variantId: variant.id, status: 'completed' }
          })
          
          return {
            variantId: variant.id,
            variantName: variant.name,
            trafficSplit: variant.trafficSplit,
            executions: variantExecutions,
            completions: variantCompletions,
            conversionRate: variantExecutions > 0 
              ? Math.round((variantCompletions / variantExecutions) * 100) 
              : 0
          }
        }))
      : []

    return NextResponse.json({
      sequence: {
        id: sequence.id,
        name: sequence.name,
        triggerType: sequence.triggerType,
        isActive: sequence.isActive
      },
      summary: {
        totalEnrollments,
        activeEnrollments,
        completedEnrollments,
        cancelledEnrollments,
        completionRate
      },
      trends: {
        dailyEnrollments,
        period: { days, startDate, endDate: new Date() }
      },
      stepMetrics,
      variantComparison,
      analytics
    })
  } catch (error) {
    console.error('Error fetching sequence analytics:', error)
    return NextResponse.json({ error: 'Failed to fetch sequence analytics' }, { status: 500 })
  }
}
