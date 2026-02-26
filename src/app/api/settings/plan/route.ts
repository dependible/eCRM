/**
 * Plan & Feature Flag Management
 * GET  /api/settings/plan   — return current plan + enabled features
 * PUT  /api/settings/plan   — change plan (super_admin only, e.g. from admin panel)
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  PLAN_TIERS,
  type Plan,
  getFeaturesForPlan,
  getPricingMatrix,
  invalidatePlanCache,
} from '@/lib/featureFlags'

// ── GET ───────────────────────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  const { user, error } = await requireAuth(request)
  if (error) return error

  const client = await db.client.findUnique({
    where:  { id: user.clientId },
    select: { plan: true },
  })

  const plan = (client?.plan ?? 'free') as Plan

  return NextResponse.json({
    currentPlan:    plan,
    plans:          PLAN_TIERS,
    enabledFeatures: getFeaturesForPlan(plan),
    pricingMatrix:  getPricingMatrix(),
  })
}

// ── PUT ───────────────────────────────────────────────────────────────────────
export async function PUT(request: NextRequest) {
  const { user, error } = await requireAuth(request)
  if (error) return error

  // Only super_admin can change plans (billing system integration point)
  if (!user.permissions?.includes('admin.super')) {
    return NextResponse.json({ error: 'Forbidden — super admin only' }, { status: 403 })
  }

  const body = await request.json()
  const { plan } = body

  if (!PLAN_TIERS.includes(plan)) {
    return NextResponse.json(
      { error: `Invalid plan. Must be one of: ${PLAN_TIERS.join(', ')}` },
      { status: 400 }
    )
  }

  const updated = await db.client.update({
    where:  { id: user.clientId },
    data:   { plan },
    select: { id: true, name: true, plan: true },
  })

  // Bust the in-process cache so feature checks use the new plan immediately
  invalidatePlanCache(user.clientId)

  // Audit log
  await db.auditLog.create({
    data: {
      clientId:   user.clientId,
      userId:     user.id,
      action:     'plan_change',
      entityType: 'Client',
      entityId:   user.clientId,
      changes:    JSON.stringify({ plan }),
      ipAddress:  request.headers.get('x-forwarded-for') || 'unknown',
    },
  })

  return NextResponse.json({
    ...updated,
    enabledFeatures: getFeaturesForPlan(plan as Plan),
  })
}
