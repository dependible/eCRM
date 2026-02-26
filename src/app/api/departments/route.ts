/**
 * /api/departments
 *
 * GET  — list departments for the client
 * POST — create a new department
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const departments = await prisma.department.findMany({
    where:   { clientId: user.clientId, isActive: true },
    include: {
      _count: { select: { members: true } },
      leader: { select: { id: true, name: true, avatar: true } },
    },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json({ departments })
}

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: { name: string; description?: string; leaderId?: string; capacity?: number }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  if (!body.name?.trim()) {
    return NextResponse.json({ error: 'name is required' }, { status: 400 })
  }

  try {
    const department = await prisma.department.create({
      data: {
        clientId:    user.clientId,
        name:        body.name.trim(),
        description: body.description ?? null,
        leaderId:    body.leaderId    ?? null,
        capacity:    body.capacity    ?? null,
      },
    })
    return NextResponse.json({ department }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/departments]', err)
    return NextResponse.json({ error: 'Failed to create department' }, { status: 500 })
  }
}
