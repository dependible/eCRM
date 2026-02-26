/**
 * POST /api/departments/placement
 *
 * Place a convert into a department (or remove them).
 * Also advances stage to 'in_department' if currently 'in_fellowship' or earlier.
 *
 * Body: { convertId, departmentId, role?, notes? }
 *       To remove: { convertId, departmentId: null }
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

const STAGE_ORDER = [
  'new', 'in_follow_up', 'in_classes', 'in_department',
  'in_fellowship', 'established', 'inactive', 'transferred',
]

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: { convertId: string; departmentId: string | null; role?: string; notes?: string }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const { convertId, departmentId, role, notes } = body
  if (!convertId) return NextResponse.json({ error: 'convertId is required' }, { status: 400 })

  const convert = await prisma.convert.findFirst({
    where:  { id: convertId, clientId: user.clientId },
    select: { id: true, firstName: true, stage: true, departmentId: true },
  })
  if (!convert) return NextResponse.json({ error: 'Convert not found' }, { status: 404 })

  if (departmentId) {
    const dept = await prisma.department.findFirst({
      where:  { id: departmentId, clientId: user.clientId, isActive: true },
      select: { id: true, name: true, capacity: true, _count: { select: { members: true } } },
    })
    if (!dept) return NextResponse.json({ error: 'Department not found' }, { status: 404 })

    // Capacity check
    if (dept.capacity !== null && dept._count.members >= dept.capacity) {
      return NextResponse.json({ error: 'Department is at full capacity' }, { status: 409 })
    }
  }

  // Determine if stage should advance
  const currentStageIdx = STAGE_ORDER.indexOf(convert.stage.toLowerCase().replace(/ /g, '_'))
  const targetStageIdx  = STAGE_ORDER.indexOf('in_department')
  const shouldAdvance   = departmentId && currentStageIdx < targetStageIdx

  // Update convert
  const updated = await prisma.convert.update({
    where: { id: convertId },
    data: {
      departmentId: departmentId ?? null,
      ...(shouldAdvance ? { stage: 'in_department' } : {}),
    },
    select: { id: true, firstName: true, lastName: true, stage: true, departmentId: true },
  })

  // Log interaction
  await prisma.interaction.create({
    data: {
      convertId,
      clientId:  user.clientId,
      userId:    user.id,
      type:      'department_placement',
      channel:   'in_person',
      direction: 'inbound',
      content:   departmentId
        ? `Placed in department${role ? ` as ${role}` : ''}${notes ? '. ' + notes : ''}`
        : 'Removed from department',
    },
  })

  return NextResponse.json({
    success:     true,
    convert:     updated,
    stageUpdated: shouldAdvance,
  })
}

// GET — list all placement history for a convert
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const convertId = request.nextUrl.searchParams.get('convertId')
  if (!convertId) return NextResponse.json({ error: 'convertId required' }, { status: 400 })

  const convert = await prisma.convert.findFirst({
    where:   { id: convertId, clientId: user.clientId },
    select: {
      id: true, firstName: true, lastName: true, stage: true,
      departmentId: true,
      department: {
        select: { id: true, name: true, description: true },
      },
    },
  })
  if (!convert) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Interactions logged as department_placement
  const history = await prisma.interaction.findMany({
    where:   { convertId, clientId: user.clientId, type: 'department_placement' },
    orderBy: { createdAt: 'desc' },
    select:  { id: true, content: true, createdAt: true, user: { select: { name: true } } },
  })

  return NextResponse.json({ convert, history })
}
