// Gamification Engine Service

import { db } from '@/lib/db'

export interface PointRule {
  action: string
  points: number
  description: string
  cooldownMinutes?: number
}

export interface BadgeDefinition {
  id: string
  name: string
  description: string
  icon: string
  criteria: string
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
}

// Point rules for various actions
export const POINT_RULES: PointRule[] = [
  { action: 'welcome_call', points: 10, description: 'Complete first welcome call' },
  { action: 'follow_up_visit', points: 25, description: 'Complete a follow-up visit' },
  { action: 'stage_progress', points: 50, description: 'Convert progresses to next stage' },
  { action: 'class_enrollment', points: 30, description: 'Enroll convert in foundation class' },
  { action: 'health_recovery', points: 75, description: 'Help at-risk convert return to healthy score' },
  { action: 'perfect_week', points: 100, description: 'Complete all weekly tasks on time' },
  { action: 'mentor_champion', points: 200, description: '3 mentees reach established status' },
  { action: 'task_completed', points: 5, description: 'Complete any task' },
  { action: 'interaction_logged', points: 2, description: 'Log an interaction' },
  { action: 'alert_resolved', points: 15, description: 'Resolve an alert' },
  { action: 'milestone_achieved', points: 25, description: 'Convert achieves a milestone' },
  { action: 'attendance_marked', points: 3, description: 'Mark attendance for a service' },
]

// Badge definitions
export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  { id: 'first_contact', name: 'First Contact', description: 'Made your first contact call', icon: '📞', criteria: 'Complete 1 welcome call', rarity: 'common' },
  { id: 'connector', name: 'Connector', description: 'Enrolled 10 converts in classes', icon: '🔗', criteria: 'Enroll 10 converts in foundation classes', rarity: 'uncommon' },
  { id: 'shepherd', name: 'Good Shepherd', description: 'Helped 5 converts reach established status', icon: '🐑', criteria: 'Guide 5 converts to established stage', rarity: 'rare' },
  { id: 'retention_hero', name: 'Retention Hero', description: 'Recovered 10 at-risk converts', icon: '🦸', criteria: 'Recover 10 at-risk converts', rarity: 'epic' },
  { id: 'perfect_month', name: 'Perfect Month', description: 'Completed all tasks for a month', icon: '⭐', criteria: 'Complete all tasks for 30 days', rarity: 'legendary' },
  { id: 'mentor', name: 'Mentor', description: 'Successfully mentored 3 converts', icon: '🎓', criteria: 'Mentor 3 converts to established', rarity: 'rare' },
  { id: 'communicator', name: 'Master Communicator', description: 'Sent 100 messages', icon: '💬', criteria: 'Send 100 messages via any channel', rarity: 'uncommon' },
  { id: 'early_bird', name: 'Early Bird', description: 'Completed tasks before due date for a week', icon: '🌅', criteria: 'Complete tasks early for 7 days', rarity: 'common' },
  { id: 'streak_7', name: 'Week Warrior', description: '7-day task completion streak', icon: '🔥', criteria: 'Complete tasks for 7 consecutive days', rarity: 'uncommon' },
  { id: 'streak_30', name: 'Monthly Master', description: '30-day task completion streak', icon: '🏆', criteria: 'Complete tasks for 30 consecutive days', rarity: 'legendary' },
]

export class GamificationService {
  // Award points to a user
  static async awardPoints(
    userId: string,
    clientId: string,
    action: string,
    referenceId?: string
  ): Promise<{ points: number; newTotal: number; levelUp: boolean }> {
    const rule = POINT_RULES.find(r => r.action === action)
    if (!rule) {
      return { points: 0, newTotal: 0, levelUp: false }
    }

    // Check cooldown
    if (rule.cooldownMinutes) {
      const recentPoints = await db.point.findFirst({
        where: {
          userId,
          action,
          createdAt: {
            gte: new Date(Date.now() - rule.cooldownMinutes * 60 * 1000)
          }
        }
      })
      if (recentPoints) {
        return { points: 0, newTotal: 0, levelUp: false }
      }
    }

    // Create point record
    await db.point.create({
      data: {
        userId,
        clientId,
        action,
        points: rule.points,
        referenceId
      }
    })

    // Get new total
    const totalPoints = await db.point.aggregate({
      where: { userId },
      _sum: { points: true }
    })

    const newTotal = totalPoints._sum.points || 0

    // Check for level up (every 100 points)
    const previousLevel = Math.floor((newTotal - rule.points) / 100)
    const currentLevel = Math.floor(newTotal / 100)

    return {
      points: rule.points,
      newTotal,
      levelUp: currentLevel > previousLevel
    }
  }

  // Check and award badges
  static async checkBadges(userId: string, clientId: string): Promise<string[]> {
    const awardedBadges: string[] = []

    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    // Gather all stats in parallel for performance
    const [
      completedTasks,
      interactions,
      convertsHelped,
      convertsMentored,
      classEnrollments,
      recoveries,
      overdueTasksLast30,
      completedTasksLast30,
      recentCompletedTasks,
      taskStreak,
    ] = await Promise.all([
      db.task.count({ where: { userId, status: 'completed' } }),
      db.interaction.count({ where: { userId } }),
      db.convert.count({ where: { assignedWorkerId: userId, stage: 'established' } }),
      db.convert.count({ where: { assignedMentorId: userId, stage: 'established' } }),
      db.point.count({ where: { userId, action: 'class_enrollment' } }),
      db.point.count({ where: { userId, action: 'health_recovery' } }),
      // Tasks that were due in last 30 days but not completed (overdue)
      db.task.count({
        where: {
          userId,
          status: { not: 'completed' },
          dueDate: { lt: now, gte: thirtyDaysAgo },
        },
      }),
      // Tasks completed in last 30 days
      db.task.count({
        where: { userId, status: 'completed', completedAt: { gte: thirtyDaysAgo } },
      }),
      // Recent completed tasks for early-bird detection
      db.task.findMany({
        where: { userId, status: 'completed', completedAt: { gte: sevenDaysAgo } },
        select: { completedAt: true, dueDate: true },
      }),
      db.streak.findFirst({ where: { userId, type: 'task_completion' } }),
    ])

    // Count tasks completed before their due date in the last 7 days
    const earlyCompletions = recentCompletedTasks.filter(
      (t) => t.completedAt && t.dueDate && t.completedAt < t.dueDate
    ).length

    // Check each badge
    for (const badge of BADGE_DEFINITIONS) {
      const existingBadge = await db.userBadge.findFirst({
        where: { userId, badgeId: badge.id },
      })
      if (existingBadge) continue

      let qualifies = false

      switch (badge.id) {
        case 'first_contact':
          // Awarded after completing first task (proxy for welcome call)
          qualifies = completedTasks >= 1
          break
        case 'connector':
          // Enrolled 10 converts in foundation classes (tracked via points)
          qualifies = classEnrollments >= 10
          break
        case 'shepherd':
          // Guided 5 converts to established stage as assigned worker
          qualifies = convertsHelped >= 5
          break
        case 'retention_hero':
          // Recovered 10 at-risk converts (health_recovery points awarded)
          qualifies = recoveries >= 10
          break
        case 'perfect_month':
          // At least 1 task completed in last 30 days, zero overdue tasks
          qualifies = completedTasksLast30 >= 1 && overdueTasksLast30 === 0
          break
        case 'mentor':
          // Mentored 3 converts to established stage as assigned mentor
          qualifies = convertsMentored >= 3
          break
        case 'communicator':
          // Logged or sent 100 interactions via any channel
          qualifies = interactions >= 100
          break
        case 'early_bird':
          // Completed at least 7 tasks before their due date in the last 7 days
          qualifies = earlyCompletions >= 7
          break
        case 'streak_7':
          // Achieved a 7-day task completion streak (best ever counts)
          qualifies = (taskStreak?.bestCount ?? 0) >= 7
          break
        case 'streak_30':
          // Achieved a 30-day task completion streak (best ever counts)
          qualifies = (taskStreak?.bestCount ?? 0) >= 30
          break
      }

      if (qualifies) {
        await db.userBadge.create({
          data: {
            userId,
            clientId,
            badgeId: badge.id,
            badgeName: badge.name,
            badgeIcon: badge.icon,
          },
        })
        awardedBadges.push(badge.id)
      }
    }

    return awardedBadges
  }

  // Get user points and stats
  static async getUserStats(userId: string): Promise<{
    totalPoints: number
    level: number
    pointsToNextLevel: number
    recentPoints: { action: string; points: number; createdAt: Date }[]
    badges: { id: string; name: string; icon: string; earnedAt: Date }[]
    streak: { current: number; best: number }
  }> {
    const [totalPoints, recentPoints, badges, streaks] = await Promise.all([
      db.point.aggregate({
        where: { userId },
        _sum: { points: true }
      }),
      db.point.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { action: true, points: true, createdAt: true }
      }),
      db.userBadge.findMany({
        where: { userId },
        select: { badgeId: true, badgeName: true, badgeIcon: true, awardedAt: true }
      }),
      db.streak.findMany({
        where: { userId }
      })
    ])

    const points = totalPoints._sum.points || 0
    const level = Math.floor(points / 100) + 1
    const pointsToNextLevel = (level * 100) - points

    // Find task streak
    const taskStreak = streaks.find(s => s.type === 'task_completion')

    return {
      totalPoints: points,
      level,
      pointsToNextLevel,
      recentPoints: recentPoints.map(p => ({
        action: p.action,
        points: p.points,
        createdAt: p.createdAt
      })),
      badges: badges.map(b => ({
        id: b.badgeId,
        name: b.badgeName,
        icon: b.badgeIcon,
        earnedAt: b.awardedAt
      })),
      streak: {
        current: taskStreak?.currentCount || 0,
        best: taskStreak?.bestCount || 0
      }
    }
  }

  // Get leaderboard
  static async getLeaderboard(
    clientId: string,
    scope: 'church' | 'department' | 'zone' = 'church',
    limit: number = 10
  ): Promise<{ rank: number; userId: string; name: string; points: number; avatar?: string }[]> {
    const users = await db.user.findMany({
      where: { clientId, isActive: true },
      include: {
        points: {
          select: { points: true }
        }
      }
    })

    // Calculate total points per user
    const userPoints = users.map(user => ({
      userId: user.id,
      name: user.name,
      avatar: user.avatar,
      points: user.points.reduce((acc, p) => acc + p.points, 0)
    }))

    // Sort by points and rank
    return userPoints
      .sort((a, b) => b.points - a.points)
      .slice(0, limit)
      .map((user, index) => ({
        rank: index + 1,
        ...user
      }))
  }

  // Update streak
  static async updateStreak(userId: string, type: string): Promise<{ current: number; best: number; continued: boolean }> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    let streak = await db.streak.findFirst({
      where: { userId, type }
    })

    if (!streak) {
      streak = await db.streak.create({
        data: {
          userId,
          type,
          currentCount: 1,
          bestCount: 1,
          lastActivity: today
        }
      })
    } else {
      const lastActivity = new Date(streak.lastActivity)
      lastActivity.setHours(0, 0, 0, 0)

      if (lastActivity.getTime() === yesterday.getTime()) {
        // Continue streak
        const newCurrent = streak.currentCount + 1
        streak = await db.streak.update({
          where: { id: streak.id },
          data: {
            currentCount: newCurrent,
            bestCount: Math.max(newCurrent, streak.bestCount),
            lastActivity: today
          }
        })
      } else if (lastActivity.getTime() < yesterday.getTime()) {
        // Reset streak
        streak = await db.streak.update({
          where: { id: streak.id },
          data: {
            currentCount: 1,
            lastActivity: today
          }
        })
      }
      // If lastActivity is today, don't update
    }

    return {
      current: streak.currentCount,
      best: streak.bestCount,
      continued: streak.currentCount > 1
    }
  }
}
