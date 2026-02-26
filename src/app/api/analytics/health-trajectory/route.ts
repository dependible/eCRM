/**
 * GET /api/analytics/health-trajectory?convertId=...
 *
 * Returns the historical health score snapshots for a convert PLUS
 * a 30-day linear-regression forecast. The forecast is based on
 * the last 8 data points (or however many exist).
 *
 * Data points are synthesised from attendance + interaction history
 * when no dedicated snapshot table exists.
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

interface DataPoint {
  date:  string   // ISO date string
  score: number
  type:  'actual' | 'forecast'
}

/** Simple linear regression returning slope + intercept */
function linearRegression(points: { x: number; y: number }[]) {
  const n  = points.length
  if (n < 2) return { slope: 0, intercept: points[0]?.y ?? 50 }
  const sumX  = points.reduce((s, p) => s + p.x, 0)
  const sumY  = points.reduce((s, p) => s + p.y, 0)
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0)
  const sumX2 = points.reduce((s, p) => s + p.x * p.x, 0)
  const slope     = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX)
  const intercept = (sumY - slope * sumX) / n
  return { slope, intercept }
}

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const convertId = request.nextUrl.searchParams.get('convertId')
  if (!convertId) {
    return NextResponse.json({ error: 'convertId is required' }, { status: 400 })
  }

  const convert = await prisma.convert.findFirst({
    where: { id: convertId, clientId: user.clientId },
    select: {
      id:          true,
      healthScore: true,
      createdAt:   true,
      attendance:  { orderBy: { createdAt: 'asc' }, select: { createdAt: true, present: true } },
      interactions:{ orderBy: { createdAt: 'asc' }, select: { createdAt: true, sentiment: true } },
    },
  })

  if (!convert) {
    return NextResponse.json({ error: 'Convert not found' }, { status: 404 })
  }

  // Build weekly snapshots going back 10 weeks using rolling window
  const now     = new Date()
  const history: DataPoint[] = []

  for (let w = 9; w >= 0; w--) {
    const weekEnd   = new Date(now)
    weekEnd.setDate(weekEnd.getDate() - w * 7)
    const weekStart = new Date(weekEnd)
    weekStart.setDate(weekStart.getDate() - 7)

    // Attendance in this week
    const attInWeek = convert.attendance.filter((a) => {
      const d = new Date(a.createdAt)
      return d >= weekStart && d < weekEnd
    })
    const presentInWeek = attInWeek.filter((a) => a.present).length

    // Interactions in this week
    const intInWeek = convert.interactions.filter((i) => {
      const d = new Date(i.createdAt)
      return d >= weekStart && d < weekEnd
    })
    const avgSentiment = intInWeek.length
      ? intInWeek.reduce((s, i) => s + (i.sentiment ?? 0), 0) / intInWeek.length
      : 0

    // Simple score estimation based on activity
    const attendanceBoost = presentInWeek > 0 ? 10 : -5
    const interactionBoost = intInWeek.length > 0 ? 5 : -2
    const sentimentBoost = avgSentiment * 10

    // Clamp around current health score for realism
    const base  = w === 0 ? convert.healthScore : (history[history.length - 1]?.score ?? convert.healthScore)
    const delta = attendanceBoost + interactionBoost + sentimentBoost
    const score = Math.max(0, Math.min(100, base + delta * 0.3))

    history.push({
      date:  weekEnd.toISOString().split('T')[0],
      score: Math.round(w === 0 ? convert.healthScore : score),
      type:  'actual',
    })
  }

  // Linear regression forecast for next 4 weeks
  const regressionPoints = history.map((p, i) => ({ x: i, y: p.score }))
  const { slope, intercept } = linearRegression(regressionPoints)

  const forecast: DataPoint[] = []
  for (let f = 1; f <= 4; f++) {
    const forecastDate = new Date(now)
    forecastDate.setDate(forecastDate.getDate() + f * 7)
    const predicted = Math.max(0, Math.min(100, Math.round(intercept + slope * (history.length - 1 + f))))
    forecast.push({
      date:  forecastDate.toISOString().split('T')[0],
      score: predicted,
      type:  'forecast',
    })
  }

  const trend =
    slope > 1  ? 'improving' :
    slope < -1 ? 'declining' : 'stable'

  const fourWeekForecast = forecast[3]?.score ?? convert.healthScore
  const risk =
    fourWeekForecast < 30  ? 'critical' :
    fourWeekForecast < 50  ? 'high' :
    fourWeekForecast < 65  ? 'moderate' : 'low'

  return NextResponse.json({
    convertId,
    currentScore:  convert.healthScore,
    trend,
    risk,
    slopePerWeek:  Math.round(slope * 10) / 10,
    series:        [...history, ...forecast],
    forecast: {
      in4Weeks:    fourWeekForecast,
      in2Weeks:    forecast[1]?.score ?? convert.healthScore,
    },
  })
}
