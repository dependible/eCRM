/**
 * Unit tests for src/lib/featureFlags.ts
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  hasFeatureSync,
  getFeaturesForPlan,
  getPricingMatrix,
  PLAN_TIERS,
  FEATURE_PLANS,
} from '@/lib/featureFlags'

describe('hasFeatureSync', () => {
  it('free plan can access free features', () => {
    expect(hasFeatureSync('free', 'convert_management')).toBe(true)
    expect(hasFeatureSync('free', 'task_management')).toBe(true)
  })

  it('free plan cannot access starter+ features', () => {
    expect(hasFeatureSync('free', 'email_messaging')).toBe(false)
    expect(hasFeatureSync('free', 'sequences_automation')).toBe(false)
  })

  it('professional plan can access professional features', () => {
    expect(hasFeatureSync('professional', 'sequences_automation')).toBe(true)
    expect(hasFeatureSync('professional', 'gamification')).toBe(true)
    expect(hasFeatureSync('professional', 'white_label')).toBe(true)
  })

  it('professional plan cannot access enterprise features', () => {
    expect(hasFeatureSync('professional', 'multi_site_denomination')).toBe(false)
    expect(hasFeatureSync('professional', 'custom_domain')).toBe(false)
  })

  it('enterprise plan can access all features', () => {
    expect(hasFeatureSync('enterprise', 'multi_site_denomination')).toBe(true)
    expect(hasFeatureSync('enterprise', 'dedicated_instance')).toBe(true)
    expect(hasFeatureSync('enterprise', 'convert_management')).toBe(true)
  })

  it('unknown feature defaults to allowed', () => {
    expect(hasFeatureSync('free', 'feature_that_does_not_exist')).toBe(true)
  })
})

describe('getFeaturesForPlan', () => {
  it('enterprise includes all defined features', () => {
    const enterpriseFeatures = getFeaturesForPlan('enterprise')
    const allFeatures = Object.keys(FEATURE_PLANS)
    for (const feature of allFeatures) {
      expect(enterpriseFeatures).toContain(feature)
    }
  })

  it('free plan has fewer features than enterprise', () => {
    const freeFeatures = getFeaturesForPlan('free')
    const enterpriseFeatures = getFeaturesForPlan('enterprise')
    expect(freeFeatures.length).toBeLessThan(enterpriseFeatures.length)
  })

  it('each plan tier has more features than the one below', () => {
    const counts = PLAN_TIERS.map(p => getFeaturesForPlan(p).length)
    for (let i = 1; i < counts.length; i++) {
      expect(counts[i]).toBeGreaterThan(counts[i - 1])
    }
  })
})

describe('getPricingMatrix', () => {
  it('returns an entry for each plan', () => {
    const matrix = getPricingMatrix()
    for (const plan of PLAN_TIERS) {
      expect(matrix[plan]).toBeDefined()
      expect(Array.isArray(matrix[plan])).toBe(true)
    }
  })
})
