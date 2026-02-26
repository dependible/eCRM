/**
 * Unit tests for src/services/challengeEngine.ts
 *
 * The challenge catalogue is hardcoded (CHALLENGE_CATALOGUE).
 * evaluateChallenges() calls:
 *   - prisma.point.findMany  — to check already-earned challenge IDs
 *   - Various count queries  — to evaluate if thresholds are met
 *   - prisma.point.create    — to award points
 *   - prisma.userBadge.create — to award badge
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { db } from '@/lib/db'

import { evaluateChallenges, CHALLENGE_CATALOGUE } from '@/services/challengeEngine'

const mockDb = db as unknown as Record<string, Record<string, ReturnType<typeof vi.fn>>>

function setupBaseMocks() {
  mockDb.point.findMany.mockResolvedValue([])        // no existing earned challenges
  mockDb.point.create.mockResolvedValue({ id: 'pt_001' })
  mockDb.userBadge.create.mockResolvedValue({ id: 'ub_001' })
  mockDb.notification.create.mockResolvedValue({ id: 'notif_001' })
  mockDb.user.findUnique.mockResolvedValue({ id: 'usr_001', clientId: 'cli_001' })
  mockDb.streak.upsert.mockResolvedValue({ currentCount: 1, bestCount: 1 })
  mockDb.interaction.count.mockResolvedValue(0)
  mockDb.attendance.findMany.mockResolvedValue([])
  mockDb.task.count.mockResolvedValue(0)
  mockDb.convert.count.mockResolvedValue(0)
}

describe('evaluateChallenges', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setupBaseMocks()
  })

  it('returns { awarded: [] } when all challenges are already earned', async () => {
    const allEarned = CHALLENGE_CATALOGUE.map(c => ({ action: `challenge:${c.id}` }))
    mockDb.point.findMany.mockResolvedValue(allEarned)

    const result = await evaluateChallenges('usr_001', 'follow_up_count')
    expect(result).toEqual({ awarded: [] })
    expect(mockDb.point.create).not.toHaveBeenCalled()
  })

  it('does not throw when counts are zero (thresholds not met)', async () => {
    mockDb.interaction.count.mockResolvedValue(0)

    const result = await evaluateChallenges('usr_001', 'follow_up_count')
    expect(result).toBeDefined()
    expect(Array.isArray(result.awarded)).toBe(true)
    // With 0 interactions no challenge should be awarded
    expect(result.awarded).toHaveLength(0)
  })

  it('awards follow_up_count challenge when threshold is met', async () => {
    const challenge = CHALLENGE_CATALOGUE.find(c => c.type === 'follow_up_count')
    if (!challenge) return  // Skip if catalogue has no follow_up_count entry

    // Exactly meet the lowest threshold
    mockDb.interaction.count.mockResolvedValue(challenge.target)

    const result = await evaluateChallenges('usr_001', 'follow_up_count')
    expect(result.awarded.length).toBeGreaterThan(0)
    expect(mockDb.point.create).toHaveBeenCalled()
  })

  it('does not re-award an already-earned challenge', async () => {
    const challenge = CHALLENGE_CATALOGUE.find(c => c.type === 'follow_up_count')
    if (!challenge) return

    // Mark this specific challenge as already earned
    mockDb.point.findMany.mockResolvedValue([
      { action: `challenge:${challenge.id}` },
    ])
    mockDb.interaction.count.mockResolvedValue(challenge.target)

    const result = await evaluateChallenges('usr_001', 'follow_up_count')
    // The specific challenge should be skipped — possibly 0 or fewer awards
    const alreadyEarnedId = result.awarded.find(a => a.challengeId === challenge.id)
    expect(alreadyEarnedId).toBeUndefined()
  })

  it('returns { awarded: [] } for a trigger with no matching catalogue entries', async () => {
    // 'prayer_count' may have entries; pre-earn all of them
    const prayerChallenges = CHALLENGE_CATALOGUE.filter(c => c.type === 'prayer_count')
    const allEarned = prayerChallenges.map(c => ({ action: `challenge:${c.id}` }))
    mockDb.point.findMany.mockResolvedValue(allEarned)

    const result = await evaluateChallenges('usr_001', 'prayer_count')
    expect(result.awarded).toHaveLength(0)
  })
})
