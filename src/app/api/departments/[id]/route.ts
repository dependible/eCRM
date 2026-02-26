/**
 * /api/departments/:id
 * PATCH  — update department
 * DELETE — soft-delete (isActive = false)
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const existing = await prisma.department.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!existing) return NextResponse.json({ error: 'Department not found' }, { status: 404 })

  let body: { name?: string; description?: string; leaderId?: string; capacity?: number }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const department = await prisma.department.update({
    where: { id: params.id },
    data: {
      ...(body.name        !== undefined ? { name:        body.name }        : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.leaderId    !== undefined ? { leaderId:    body.leaderId }    : {}),
      ...(body.capacity    !== undefined ? { capacity:    body.capacity }    : {}),
    },
  })
  return NextResponse.json({ department })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const existing = await prisma.department.findFirst({
    where: { id: params.id, clientId: user.clientId },
  })
  if (!existing) return NextResponse.json({ error: 'Department not found' }, { status: 404 })

  await prisma.department.update({
    where: { id: params.id },
    data:  { isActive: false },
  })
  return NextResponse.json({ success: true })
}
