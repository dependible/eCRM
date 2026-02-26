/**
 * Audit Log API
 * GET /api/audit-logs
 *
 * Returns paginated, filtered audit logs for the current tenant.
 * Admin / super-admin only.
 *
 * Query params:
 *   page        number  (default 1)
 *   limit       number  (default 50, max 200)
 *   action      string  filter by action (login, create, update, delete …)
 *   entityType  string  filter by entityType (Convert, User, Task …)
 *   entityId    string  filter by specific entity
 *   userId      string  filter by user who performed the action
 *   from        ISO date string  start of date range
 *   to          ISO date string  end of date range
 *   search      string  full-text search in action / entityType
 *
 * CSV export (Enterprise plan):
 *   format=csv  returns a CSV file download
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db } from '@/lib/db'
import { hasFeature } from '@/lib/featureFlags'

export async function GET(request: NextRequest) {
  const { user, error } = await requireAuth(request)
  if (error) return error

  // Admin-only
  const isAdmin = user.permissions?.some(p =>
    ['admin.super', 'settings.update', 'users.manage'].includes(p)
  )
  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden — admin access required' }, { status: 403 })
  }

  const { searchParams } = request.nextUrl
  const page       = Math.max(1, parseInt(searchParams.get('page')  || '1'))
  const rawLimit   = parseInt(searchParams.get('limit') || '50')
  const limit      = Math.min(rawLimit > 0 ? rawLimit : 50, 200)
  const skip       = (page - 1) * limit

  const action     = searchParams.get('action')
  const entityType = searchParams.get('entityType')
  const entityId   = searchParams.get('entityId')
  const userId     = searchParams.get('userId')
  const from       = searchParams.get('from')
  const to         = searchParams.get('to')
  const format     = searchParams.get('format')

  // CSV export requires Enterprise plan
  if (format === 'csv') {
    const canExport = await hasFeature(user.clientId, 'audit_log_export')
    if (!canExport) {
      return NextResponse.json(
        { error: 'Audit log CSV export requires the Enterprise plan.' },
        { status: 402 }
      )
    }
  }

  const where = {
    clientId:    user.clientId,
    ...(action     && { action:     { contains: action,     mode: 'insensitive' as const } }),
    ...(entityType && { entityType: { contains: entityType, mode: 'insensitive' as const } }),
    ...(entityId   && { entityId }),
    ...(userId     && { userId }),
    ...(from || to ? {
      createdAt: {
        ...(from && { gte: new Date(from) }),
        ...(to   && { lte: new Date(to)   }),
      },
    } : {}),
  }

  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    }),
    db.auditLog.count({ where }),
  ])

  // ── CSV export ─────────────────────────────────────────────────────────────
  if (format === 'csv') {
    const headers = ['id', 'createdAt', 'action', 'entityType', 'entityId', 'userId', 'userName', 'ipAddress']
    const rows = logs.map(l => [
      l.id,
      l.createdAt.toISOString(),
      l.action,
      l.entityType,
      l.entityId ?? '',
      l.userId   ?? '',
      l.user?.name ?? '',
      l.ipAddress ?? '',
    ])
    const csv = [headers, ...rows]
      .map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    return new NextResponse(csv, {
      status:  200,
      headers: {
        'Content-Type':        'text/csv',
        'Content-Disposition': `attachment; filename="audit-logs-${Date.now()}.csv"`,
      },
    })
  }

  // ── JSON response ──────────────────────────────────────────────────────────
  return NextResponse.json({
    logs,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  })
}
