/**
 * Multi-Site Denomination API
 *
 * GET  /api/denomination          — get denomination overview (parent + all branches)
 * POST /api/denomination/branches — register a new branch under this denomination
 *
 * Only Enterprise plan clients can use this feature.
 * The requesting client must be the parent (denomination head).
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db } from '@/lib/db'
import { hasFeature } from '@/lib/featureFlags'

// ── GET: Denomination overview ────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  const { user, error } = await requireAuth(request)
  if (error) return error

  if (!(await hasFeature(user.clientId, 'multi_site_denomination'))) {
    return NextResponse.json(
      { error: 'Multi-site denomination requires the Enterprise plan.' },
      { status: 402 }
    )
  }

  const client = await db.client.findUnique({
    where:  { id: user.clientId },
    select: {
      id:            true,
      name:          true,
      slug:          true,
      plan:          true,
      parentClientId: true,
      branches: {
        select: {
          id:        true,
          name:      true,
          slug:      true,
          plan:      true,
          createdAt: true,
          _count: {
            select: { converts: true, users: true },
          },
        },
        orderBy: { name: 'asc' },
      },
    },
  })

  if (!client) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  // Aggregate stats across all branches
  const branchIds = client.branches.map(b => b.id)
  const [totalConverts, totalUsers, stageBreakdown] = await Promise.all([
    db.convert.count({ where: { clientId: { in: [client.id, ...branchIds] } } }),
    db.user.count({   where: { clientId: { in: [client.id, ...branchIds] } } }),
    db.convert.groupBy({
      by:    ['stage', 'clientId'],
      where: { clientId: { in: [client.id, ...branchIds] } },
      _count: true,
    }),
  ])

  return NextResponse.json({
    denomination: {
      id:           client.id,
      name:         client.name,
      slug:         client.slug,
      plan:         client.plan,
      isParent:     client.parentClientId === null,
      parentId:     client.parentClientId,
      branchCount:  client.branches.length,
    },
    branches: client.branches.map(b => ({
      ...b,
      convertCount: b._count.converts,
      userCount:    b._count.users,
    })),
    aggregates: {
      totalConverts,
      totalUsers,
      stageBreakdown,
    },
  })
}

// ── POST: Register a new branch ───────────────────────────────────────────────
export async function POST(request: NextRequest) {
  const { user, error } = await requireAuth(request)
  if (error) return error

  if (!user.permissions?.includes('admin.super')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (!(await hasFeature(user.clientId, 'multi_site_denomination'))) {
    return NextResponse.json(
      { error: 'Multi-site denomination requires the Enterprise plan.' },
      { status: 402 }
    )
  }

  const body = await request.json()
  const { name, slug } = body

  if (!name || !slug) {
    return NextResponse.json({ error: 'name and slug are required' }, { status: 400 })
  }

  // Ensure slug is unique
  const existing = await db.client.findUnique({ where: { slug } })
  if (existing) {
    return NextResponse.json({ error: `Slug "${slug}" is already taken` }, { status: 409 })
  }

  const branch = await db.client.create({
    data: {
      name,
      slug,
      plan:           'enterprise', // Branches inherit enterprise plan
      parentClientId: user.clientId,
    },
    select: {
      id:            true,
      name:          true,
      slug:          true,
      plan:          true,
      parentClientId: true,
      createdAt:     true,
    },
  })

  await db.auditLog.create({
    data: {
      clientId:   user.clientId,
      userId:     user.id,
      action:     'branch_created',
      entityType: 'Client',
      entityId:   branch.id,
      changes:    JSON.stringify({ name, slug }),
      ipAddress:  request.headers.get('x-forwarded-for') || 'unknown',
    },
  })

  return NextResponse.json(branch, { status: 201 })
}
