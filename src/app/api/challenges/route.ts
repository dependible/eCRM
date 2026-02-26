/**
 * GET  /api/challenges          — list challenge definitions + user progress
 * POST /api/challenges/evaluate — manually trigger challenge evaluation for current user
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'
import { CHALLENGE_CATALOGUE, evaluateChallenges, getLeaderboard } from '@/services/challengeEngine'

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const { searchParams } = request.nextUrl
  const view = searchParams.get('view') // 'leaderboard' | 'progress' | 'catalogue'

  // ── Leaderboard ───────────────────────────────────────────────────────────
  if (view === 'leaderboard') {
    const limit = parseInt(searchParams.get('limit') ?? '10')
    const board = await getLeaderboard(user.clientId, limit)
    return NextResponse.json({ leaderboard: board })
  }

  // ── User progress ─────────────────────────────────────────────────────────
  const [earnedPoints, badges, streaks] = await Promise.all([
    prisma.point.findMany({
      where:   { userId: user.id },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.userBadge.findMany({
      where:   { userId: user.id },
      orderBy: { earnedAt: 'desc' },
    }),
    prisma.streak.findMany({
      where: { userId: user.id },
    }),
  ])

  const totalPoints    = earnedPoints.reduce((s, p) => s + p.points, 0)
  const earnedChalIds  = new Set(
    earnedPoints
      .filter((p) => p.action.startsWith('challenge:'))
      .map((p) => p.action.replace('challenge:', ''))
  )

  const challengeProgress = CHALLENGE_CATALOGUE.map((c) => ({
    ...c,
    completed: earnedChalIds.has(c.id),
  }))

  return NextResponse.json({
    totalPoints,
    badges,
    streaks,
    challenges:   challengeProgress,
    recentPoints: earnedPoints.slice(0, 20),
  })
}

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: { trigger?: string }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const validTriggers = ['attendance_streak','follow_up_count','testimony_count','prayer_count','convert_stage']
  const trigger = body.trigger

  if (!trigger || !validTriggers.includes(trigger)) {
    // Evaluate all types
    const results = await Promise.all(
      validTriggers.map((t) => evaluateChallenges(user.id, t as any))
    )
    const awarded = results.flatMap((r) => r.awarded)
    return NextResponse.json({ awarded, message: `${awarded.length} challenge(s) completed` })
  }

  const result = await evaluateChallenges(user.id, trigger as any)
  return NextResponse.json(result)
}
