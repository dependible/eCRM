import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'


// GET /api/services/[id] - Get service details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params

    const service = await db.service.findUnique({
      where: { id, clientId: user.clientId },
      include: {
        attendances: {
          include: {
            convert: { select: { id: true, firstName: true, lastName: true } }
          }
        },
        _count: { select: { attendances: true } }
      }
    })

    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 })
    }

    return NextResponse.json({ service })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch service' }, { status: 500 })
  }
}

// PUT /api/services/[id] - Update service
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params
    const body = await request.json()

    const service = await db.service.update({
      where: { id, clientId: user.clientId },
      data: {
        name: body.name,
        type: body.type,
        date: body.date ? new Date(body.date) : undefined,
        expectedCount: body.expectedCount,
        actualCount: body.actualCount,
        notes: body.notes
      }
    })

    return NextResponse.json({ service })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update service' }, { status: 500 })
  }
}

// DELETE /api/services/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params

    await db.attendance.deleteMany({ where: { serviceId: id, service: { clientId: user.clientId } } })
    await db.service.delete({ where: { id, clientId: user.clientId } })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 })
  }
}
