/**
 * Tiered Feature Flags
 *
 * Each feature is tied to a minimum plan tier.  When a feature is requested
 * for a client that is on a lower plan, the check returns false.
 *
 * Plan hierarchy (ascending):
 *   free  →  starter  →  professional  →  enterprise
 *
 * Usage:
 *   import { hasFeature } from '@/lib/featureFlags'
 *   if (!await hasFeature(clientId, 'bulk_messaging')) {
 *     return NextResponse.json({ error: 'Upgrade to Professional' }, { status: 402 })
 *   }
 */

import { db } from '@/lib/db'

// ── Plan tier ordering ────────────────────────────────────────────────────────

export const PLAN_TIERS = ['free', 'starter', 'professional', 'enterprise'] as const
export type Plan = (typeof PLAN_TIERS)[number]

function tierIndex(plan: string): number {
  const idx = PLAN_TIERS.indexOf(plan as Plan)
  return idx === -1 ? 0 : idx
}

function meetsMinTier(clientPlan: string, minPlan: Plan): boolean {
  return tierIndex(clientPlan) >= tierIndex(minPlan)
}

// ── Feature → minimum plan map ───────────────────────────────────────────────
//
// If a feature is not listed here it is assumed to be available on all plans.

export const FEATURE_PLANS: Record<string, Plan> = {
  // ── Core CRM (all plans) ─────────────────────────────────────────────
  convert_management:        'free',
  task_management:           'free',
  basic_analytics:           'free',
  sms_messaging:             'free',
  attendance_tracking:       'free',

  // ── Starter ──────────────────────────────────────────────────────────
  email_messaging:           'starter',
  whatsapp_messaging:        'starter',
  class_management:          'starter',
  fellowship_management:     'starter',
  bulk_import:               'starter',
  api_keys:                  'starter',

  // ── Professional ─────────────────────────────────────────────────────
  sequences_automation:      'professional',
  playbooks:                 'professional',
  advanced_analytics:        'professional',
  cohort_analysis:           'professional',
  health_trajectory:         'professional',
  alert_rules:               'professional',
  ai_insights:               'professional',
  ai_churn_prediction:       'professional',
  ai_message_generation:     'professional',
  gamification:              'professional',
  webhooks:                  'professional',
  integrations:              'professional',
  bulk_messaging:            'professional',
  prayer_wall:               'professional',
  testimony_capture:         'professional',
  mass_events:               'professional',
  white_label:               'professional',
  voice_notes:               'professional',

  // ── Enterprise ───────────────────────────────────────────────────────
  multi_site_denomination:   'enterprise',
  custom_domain:             'enterprise',
  audit_log_export:          'enterprise',
  sso:                       'enterprise',
  priority_support:          'enterprise',
  dedicated_instance:        'enterprise',
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Returns the plan string for a client (cached for the request lifecycle). */
const _planCache = new Map<string, { plan: string; ts: number }>()
const CACHE_TTL_MS = 60_000 // 1 minute

async function getClientPlan(clientId: string): Promise<string> {
  const now = Date.now()
  const cached = _planCache.get(clientId)
  if (cached && now - cached.ts < CACHE_TTL_MS) return cached.plan

  const client = await db.client.findUnique({
    where:  { id: clientId },
    select: { plan: true },
  })

  const plan = client?.plan ?? 'free'
  _planCache.set(clientId, { plan, ts: now })
  return plan
}

/**
 * Check whether a client has access to a feature.
 *
 * @param clientId  The tenant's client ID
 * @param feature   Feature key (see FEATURE_PLANS above)
 * @returns         true if the client's plan meets the minimum tier
 */
export async function hasFeature(clientId: string, feature: string): Promise<boolean> {
  const minPlan = FEATURE_PLANS[feature]
  if (!minPlan) return true // Unknown feature → allow by default

  const clientPlan = await getClientPlan(clientId)
  return meetsMinTier(clientPlan, minPlan)
}

/**
 * Synchronous version — use only when you already know the plan string.
 */
export function hasFeatureSync(plan: string, feature: string): boolean {
  const minPlan = FEATURE_PLANS[feature]
  if (!minPlan) return true
  return meetsMinTier(plan, minPlan)
}

/**
 * Returns all features available for a given plan.
 */
export function getFeaturesForPlan(plan: Plan): string[] {
  return Object.entries(FEATURE_PLANS)
    .filter(([, minPlan]) => meetsMinTier(plan, minPlan))
    .map(([feature]) => feature)
}

/**
 * Returns an object describing what's included in each plan tier
 * (useful for a pricing page API).
 */
export function getPricingMatrix(): Record<Plan, string[]> {
  const matrix = {} as Record<Plan, string[]>
  for (const plan of PLAN_TIERS) {
    matrix[plan] = getFeaturesForPlan(plan)
  }
  return matrix
}

/** Invalidate the in-process plan cache for a client (call after plan upgrade). */
export function invalidatePlanCache(clientId: string): void {
  _planCache.delete(clientId)
}
