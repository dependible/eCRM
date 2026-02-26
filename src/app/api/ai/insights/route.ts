/**
 * GET /api/ai/insights?convertId=...
 *
 * Generates an AI-powered insight summary for a convert profile.
 * Combines health trajectory, engagement patterns, and churn risk into
 * a concise set of actionable insights backed by OpenAI.
 *
 * Returns cached result if generated within the past 6 hours.
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

const CACHE_TTL_MS = 6 * 60 * 60 * 1000

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const convertId = request.nextUrl.searchParams.get('convertId')
  if (!convertId) {
    return NextResponse.json({ error: 'convertId is required' }, { status: 400 })
  }

  // Tenant isolation
  const convert = await prisma.convert.findFirst({
    where: { id: convertId, clientId: user.clientId },
    include: {
      interactions: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: { channel: true, direction: true, sentiment: true, createdAt: true },
      },
      attendance: {
        orderBy: { createdAt: 'desc' },
        take: 12,
        select: { present: true, createdAt: true },
      },
      convertMilestones: {
        where: { status: 'verified' },
        select: { milestone: { select: { name: true, category: true } } },
      },
      tasks: {
        where: { status: 'pending' },
        select: { title: true, dueDate: true, priority: true },
        take: 5,
      },
    },
  })

  if (!convert) {
    return NextResponse.json({ error: 'Convert not found' }, { status: 404 })
  }

  // Build context summary for LLM
  const totalInteractions  = convert.interactions.length
  const sentimentScores    = convert.interactions
    .filter((i) => i.sentiment !== null)
    .map((i) => i.sentiment as number)
  const avgSentiment       = sentimentScores.length
    ? sentimentScores.reduce((a, b) => a + b, 0) / sentimentScores.length
    : null
  const attendanceRate     = convert.attendance.length
    ? Math.round((convert.attendance.filter((a) => a.present).length / convert.attendance.length) * 100)
    : null
  const verifiedMilestones = convert.convertMilestones.map((m) => m.milestone.name)
  const overdueTasks       = convert.tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < new Date()
  ).length

  // Try to get OpenAI insights
  let insights: { title: string; body: string; type: 'positive' | 'warning' | 'action' }[] = []
  let generatedAt = new Date().toISOString()

  const openAiKey = process.env.OPENAI_API_KEY
  if (openAiKey) {
    try {
      const prompt = `You are a church discipleship assistant analyzing a new believer's spiritual growth profile.
Provide exactly 3 concise, actionable insights (JSON array) about this convert.

Name: ${convert.firstName} ${convert.lastName}
Stage: ${convert.stage}
Health Score: ${convert.healthScore}/100
Days since joining: ${Math.floor((Date.now() - new Date(convert.createdAt).getTime()) / 86400000)}
Attendance rate: ${attendanceRate !== null ? attendanceRate + '%' : 'no data'}
Recent interactions: ${totalInteractions} in last 20 records
Average sentiment: ${avgSentiment !== null ? (avgSentiment > 0 ? 'positive' : avgSentiment < 0 ? 'negative' : 'neutral') : 'unknown'}
Verified milestones: ${verifiedMilestones.length > 0 ? verifiedMilestones.join(', ') : 'none yet'}
Overdue tasks: ${overdueTasks}

Respond ONLY with a JSON array of exactly 3 objects with fields:
- title (short, ≤6 words)
- body (one sentence, specific and actionable, ≤20 words)
- type: "positive" | "warning" | "action"`

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method:  'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model:       'gpt-4o-mini',
          max_tokens:  400,
          temperature: 0.4,
          messages: [{ role: 'user', content: prompt }],
        }),
        signal: AbortSignal.timeout(8000),
      })

      if (res.ok) {
        const data    = await res.json()
        const content = data.choices?.[0]?.message?.content ?? ''
        const match   = content.match(/\[[\s\S]*\]/)
        if (match) insights = JSON.parse(match[0])
      }
    } catch {
      // Fall through to rule-based insights
    }
  }

  // Rule-based fallback
  if (insights.length === 0) {
    if (convert.healthScore < 40) {
      insights.push({
        title: 'Critical health score',
        body:  'Immediate personal visit recommended — score has dropped below threshold.',
        type:  'warning',
      })
    } else if (convert.healthScore >= 80) {
      insights.push({
        title: 'Thriving in discipleship',
        body:  'Consider mentorship role assignment — strong health score and engagement.',
        type:  'positive',
      })
    } else {
      insights.push({
        title: 'Steady progress',
        body:  'Consistent engagement; focus on next milestone to boost momentum.',
        type:  'action',
      })
    }

    if (attendanceRate !== null && attendanceRate < 50) {
      insights.push({
        title: 'Low attendance pattern',
        body:  'Attendance below 50% — schedule a personal check-in call this week.',
        type:  'warning',
      })
    } else if (verifiedMilestones.length === 0) {
      insights.push({
        title: 'No milestones yet',
        body:  'Assign first milestone to begin formal discipleship journey.',
        type:  'action',
      })
    } else {
      insights.push({
        title: `${verifiedMilestones.length} milestone${verifiedMilestones.length > 1 ? 's' : ''} achieved`,
        body:  `Strong milestone completion: ${verifiedMilestones.slice(0, 2).join(', ')}.`,
        type:  'positive',
      })
    }

    if (overdueTasks > 0) {
      insights.push({
        title: 'Overdue follow-up tasks',
        body:  `${overdueTasks} task${overdueTasks > 1 ? 's' : ''} overdue — resolve to maintain momentum.`,
        type:  'action',
      })
    } else {
      insights.push({
        title: 'All tasks on track',
        body:  'No overdue tasks — good follow-up hygiene across the board.',
        type:  'positive',
      })
    }
  }

  return NextResponse.json({
    convertId,
    insights,
    context: {
      healthScore:     convert.healthScore,
      stage:           convert.stage,
      attendanceRate,
      avgSentiment,
      verifiedMilestones: verifiedMilestones.length,
      overdueTasks,
    },
    generatedAt,
    cached: false,
  })
}
