/**
 * challengeEngine.ts
 *
 * Evaluates gamification challenges for users and awards points/badges.
 *
 * Challenge types:
 *   - attendance_streak  : attend N consecutive services
 *   - follow_up_count    : complete N follow-ups in a period
 *   - convert_stage      : advance N converts to a specific stage
 *   - prayer_count       : log N prayer requests
 *   - testimony_count    : submit N testimonies
 *   - class_completion   : complete N foundation classes
 *
 * Called from:
 *   - POST /api/attendance     (attendance_streak)
 *   - POST /api/interactions   (follow_up_count)
 *   - stage advance logic      (convert_stage)
 *   - POST /api/prayer         (prayer_count)
 *   - POST /api/testimonies    (testimony_count)
 */

import { db as prisma } from '@/lib/db'

export interface ChallengeDefinition {
  id:          string
  name:        string
  description: string
  type:        string
  target:      number      // required count
  points:      number      // points awarded on completion
  badgeId?:    string      // badge to award (optional)
  periodDays?: number      // rolling window in days (null = all-time)
  startsAt?:   Date
  endsAt?:     Date
}

// ── Hardcoded challenge catalogue (extend / DB-store later) ───────────────────
export const CHALLENGE_CATALOGUE: ChallengeDefinition[] = [
  {
    id:          'attendance_3',
    name:        '3-Week Streak',
    description: 'Attend 3 consecutive Sunday services',
    type:        'attendance_streak',
    target:      3,
    points:      50,
  },
  {
    id:          'attendance_10',
    name:        'Faithful Attendee',
    description: 'Attend 10 services this quarter',
    type:        'attendance_streak',
    target:      10,
    points:      150,
    periodDays:  90,
  },
  {
    id:          'followup_5',
    name:        'Follow-Up Champion',
    description: 'Complete 5 follow-up interactions this week',
    type:        'follow_up_count',
    target:      5,
    points:      75,
    periodDays:  7,
  },
  {
    id:          'followup_20',
    name:        'Dedicated Shepherd',
    description: 'Complete 20 follow-up interactions this month',
    type:        'follow_up_count',
    target:      20,
    points:      200,
    periodDays:  30,
  },
  {
    id:          'testimony_1',
    name:        'Witness',
    description: 'Share your first testimony',
    type:        'testimony_count',
    target:      1,
    points:      30,
  },
  {
    id:          'prayer_10',
    name:        'Prayer Warrior',
    description: 'Pray for 10 different requests',
    type:        'prayer_count',
    target:      10,
    points:      100,
    periodDays:  30,
  },
  {
    id:          'convert_established',
    name:        'Discipleship Builder',
    description: 'Help 3 converts reach "Established" stage',
    type:        'convert_stage',
    target:      3,
    points:      500,
  },
]

// ── Point & badge helpers ─────────────────────────────────────────────────────

async function awardPoints(userId: string, action: string, points: number, meta?: string) {
  await prisma.point.create({
    data: { userId, action, points, meta: meta ?? null },
  })
}

async function awardBadge(userId: string, badgeId: string) {
  try {
    await prisma.userBadge.create({ data: { userId, badgeId } })
  } catch {
    // unique constraint — already earned
  }
}

async function totalPoints(userId: string): Promise<number> {
  const agg = await prisma.point.aggregate({
    where: { userId },
    _sum:  { points: true },
  })
  return agg._sum.points ?? 0
}

// ── Individual challenge evaluators ──────────────────────────────────────────

async function evalAttendanceStreak(userId: string, def: ChallengeDefinition): Promise<boolean> {
  const since = def.periodDays
    ? new Date(Date.now() - def.periodDays * 86400000)
    : undefined

  const count = await prisma.attendance.count({
    where: {
      ...(since ? { createdAt: { gte: since } } : {}),
      // Attendance records linked to the user's assigned converts
      convert: { assignedWorkerId: userId },
      present: true,
    },
  })
  return count >= def.target
}

async function evalFollowUpCount(userId: string, def: ChallengeDefinition): Promise<boolean> {
  const since = def.periodDays
    ? new Date(Date.now() - def.periodDays * 86400000)
    : undefined

  const count = await prisma.interaction.count({
    where: {
      userId,
      direction: 'outbound',
      ...(since ? { createdAt: { gte: since } } : {}),
    },
  })
  return count >= def.target
}

async function evalTestimonyCount(userId: string, def: ChallengeDefinition): Promise<boolean> {
  const count = await prisma.testimony.count({
    where: { submittedBy: userId, isApproved: true },
  })
  return count >= def.target
}

async function evalPrayerCount(userId: string, def: ChallengeDefinition): Promise<boolean> {
  const since = def.periodDays
    ? new Date(Date.now() - def.periodDays * 86400000)
    : undefined

  const count = await prisma.prayerPledge.count({
    where: {
      userId,
      ...(since ? { prayedAt: { gte: since } } : {}),
    },
  })
  return count >= def.target
}

async function evalConvertStage(userId: string, def: ChallengeDefinition): Promise<boolean> {
  // Count converts the user mentored or followed up who reached 'established'
  const count = await prisma.convert.count({
    where: {
      OR: [{ assignedWorkerId: userId }, { assignedMentorId: userId }],
      stage: 'established',
    },
  })
  return count >= def.target
}

// ── Main evaluation entry point ───────────────────────────────────────────────

type TriggerType = 'attendance_streak' | 'follow_up_count' | 'testimony_count' | 'prayer_count' | 'convert_stage'

export async function evaluateChallenges(userId: string, trigger: TriggerType): Promise<{
  awarded: { challengeId: string; name: string; points: number }[]
}> {
  const awarded: { challengeId: string; name: string; points: number }[] = []

  // Get already-earned challenge point actions to avoid double-awarding
  const existing = await prisma.point.findMany({
    where: { userId, action: { startsWith: 'challenge:' } },
    select: { action: true },
  })
  const earnedIds = new Set(existing.map((p) => p.action.replace('challenge:', '')))

  const relevant = CHALLENGE_CATALOGUE.filter((c) => c.type === trigger)

  for (const def of relevant) {
    if (earnedIds.has(def.id)) continue  // already earned

    let met = false
    switch (trigger) {
      case 'attendance_streak': met = await evalAttendanceStreak(userId, def); break
      case 'follow_up_count':   met = await evalFollowUpCount(userId, def);    break
      case 'testimony_count':   met = await evalTestimonyCount(userId, def);   break
      case 'prayer_count':      met = await evalPrayerCount(userId, def);      break
      case 'convert_stage':     met = await evalConvertStage(userId, def);     break
    }

    if (met) {
      await awardPoints(userId, `challenge:${def.id}`, def.points, def.name)
      if (def.badgeId) await awardBadge(userId, def.badgeId)
      awarded.push({ challengeId: def.id, name: def.name, points: def.points })
    }
  }

  return { awarded }
}

// ── Leaderboard helper ────────────────────────────────────────────────────────

export async function getLeaderboard(clientId: string, limit = 10) {
  const users = await prisma.user.findMany({
    where:  { clientId },
    select: {
      id: true, name: true, avatar: true,
      points: { select: { points: true } },
      userBadges: { select: { badgeId: true } },
    },
  })

  const ranked = users
    .map((u) => ({
      userId:     u.id,
      name:       u.name,
      avatar:     u.avatar,
      totalPoints: u.points.reduce((s, p) => s + p.points, 0),
      badgeCount:  u.userBadges.length,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, limit)
    .map((u, i) => ({ ...u, rank: i + 1 }))

  return ranked
}

export { awardPoints, awardBadge, totalPoints }
