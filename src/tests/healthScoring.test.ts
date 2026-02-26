/**
 * Unit tests for src/services/healthScoring.ts
 *
 * calculateHealthScore() internally calls multiple DB helpers.
 * We test:
 *   1. getClientHealthWeights() — pure config parsing
 *   2. calculateHealthScore()   — smoke tests with DB mocks
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { db } from '@/lib/db'

import {
  getClientHealthWeights,
  calculateHealthScore,
  DEFAULT_WEIGHTS,
} from '@/services/healthScoring'

const mockDb = db as unknown as Record<string, Record<string, ReturnType<typeof vi.fn>>>

// ── getClientHealthWeights ────────────────────────────────────────────────────

describe('getClientHealthWeights', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns DEFAULT_WEIGHTS when client.config is null', async () => {
    mockDb.client.findUnique.mockResolvedValue({ id: 'cli_001', config: null })
    const weights = await getClientHealthWeights('cli_001')
    expect(weights).toEqual(DEFAULT_WEIGHTS)
  })

  it('merges custom weights with defaults', async () => {
    const customWeights = { attendance: 40 }
    mockDb.client.findUnique.mockResolvedValue({
      id:     'cli_001',
      config: JSON.stringify({ healthWeights: customWeights }),
    })
    const weights = await getClientHealthWeights('cli_001')
    expect(weights.attendance).toBe(40)
    expect(weights.communication).toBe(DEFAULT_WEIGHTS.communication)
    expect(weights.classProgress).toBe(DEFAULT_WEIGHTS.classProgress)
  })

  it('returns DEFAULT_WEIGHTS when config JSON is malformed', async () => {
    mockDb.client.findUnique.mockResolvedValue({ id: 'cli_001', config: 'NOT-VALID-JSON' })
    const weights = await getClientHealthWeights('cli_001')
    expect(weights).toEqual(DEFAULT_WEIGHTS)
  })
})

// ── calculateHealthScore ──────────────────────────────────────────────────────

describe('calculateHealthScore', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    // Baseline mocks for all internal DB helpers used by calculateHealthScore
    mockDb.attendance.findMany.mockResolvedValue([])
    mockDb.interaction.findMany.mockResolvedValue([])
    mockDb.interaction.findFirst.mockResolvedValue(null)
    mockDb.classEnrollment.findFirst.mockResolvedValue(null)
    mockDb.fellowshipMember.findFirst.mockResolvedValue(null)
    mockDb.convertMilestone.findMany.mockResolvedValue([])
    mockDb.milestone.findUnique.mockResolvedValue(null)
    mockDb.healthScoreHistory.findFirst.mockResolvedValue(null)
    mockDb.task.count.mockResolvedValue(0)
    mockDb.convert.findUnique.mockResolvedValue({
      id:        'cvt_001',
      clientId:  'cli_001',
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      stage:     'in_follow_up',
    })
    mockDb.lifeEvent.findMany.mockResolvedValue([])
    mockDb.client.findUnique.mockResolvedValue({ id: 'cli_001', config: null })
  })

  it('returns a HealthScoreResult with score between 0 and 100', async () => {
    const result = await calculateHealthScore('cvt_001')
    expect(result).toHaveProperty('score')
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
  })

  it('result has expected shape (score, factors, trend)', async () => {
    const result = await calculateHealthScore('cvt_001')
    expect(result).toHaveProperty('factors')
    expect(result).toHaveProperty('trend')
    expect(['improving', 'stable', 'declining']).toContain(result.trend)
  })

  it('applies a positive LifeEvent modifier and stays within [0, 100]', async () => {
    mockDb.lifeEvent.findMany.mockResolvedValue([
      { id: 'le_001', scoreModifier: 20, expiresAt: null },
    ])
    const result = await calculateHealthScore('cvt_001')
    expect(result.score).toBeLessThanOrEqual(100)
    expect(result.score).toBeGreaterThanOrEqual(0)
  })

  it('accepts a custom weights override without throwing', async () => {
    const customWeights = {
      attendance:    50,
      communication: 10,
      classProgress: 10,
      fellowship:    10,
      milestones:    10,
      followUp:      10,
    }
    const result = await calculateHealthScore('cvt_001', customWeights)
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
  })
})
