/**
 * Vitest global test setup
 *
 * Runs before every test file.
 * Sets up mocks for external dependencies (Prisma, crypto, env vars).
 */

import { vi } from 'vitest'

// ── Environment ───────────────────────────────────────────────────────────────
process.env.NODE_ENV       = 'test'
process.env.JWT_SECRET     = 'test-jwt-secret-at-least-32-chars-long'
process.env.DATABASE_URL   = 'postgresql://test:test@localhost:5432/test'
process.env.ENCRYPTION_KEY = 'a'.repeat(64) // 32 bytes of 0xAA — valid test key

// ── Prisma mock ───────────────────────────────────────────────────────────────
// Services import db from '@/lib/db'; we mock the entire module.
vi.mock('@/lib/db', () => {
  const mockDb = {
    convert:           { findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn(), create: vi.fn(), count: vi.fn(), groupBy: vi.fn() },
    client:            { findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
    user:              { findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
    alert:             { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), count: vi.fn() },
    alertRule:         { findMany: vi.fn() },
    task:              { findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn(), create: vi.fn(), count: vi.fn() },
    interaction:       { findMany: vi.fn(), findFirst: vi.fn(), count: vi.fn() },
    attendance:        { findMany: vi.fn(), count: vi.fn() },
    classEnrollment:   { findMany: vi.fn(), findFirst: vi.fn() },
    fellowshipMember:  { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn() },
    convertMilestone:  { findMany: vi.fn(), create: vi.fn() },
    milestone:         { findMany: vi.fn(), findUnique: vi.fn() },
    healthScore:       { create: vi.fn(), findMany: vi.fn() },
    healthScoreHistory:{ create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() },
    sequenceEnrollment:{ findMany: vi.fn(), update: vi.fn(), count: vi.fn() },
    sequenceStep:      { findMany: vi.fn(), findUnique: vi.fn() },
    notification:      { create: vi.fn(), deleteMany: vi.fn() },
    auditLog:          { create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), count: vi.fn() },
    point:             { create: vi.fn(), aggregate: vi.fn(), findMany: vi.fn() },
    userBadge:         { create: vi.fn(), findMany: vi.fn() },
    streak:            { upsert: vi.fn(), findUnique: vi.fn() },
    challenge:         { findMany: vi.fn() },
    lifeEvent:         { findMany: vi.fn() },
    $queryRaw:         vi.fn().mockResolvedValue([{ 1: 1 }]),
    $use:              vi.fn(),
    $transaction:      vi.fn(async (fn: (db: unknown) => Promise<unknown>) => fn(mockDb)),
  }
  return { db: mockDb }
})

// ── Fetch mock ────────────────────────────────────────────────────────────────
global.fetch = vi.fn()
