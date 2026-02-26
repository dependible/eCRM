import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'


// POST /api/attendance - Record attendance (single or bulk)
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { serviceId, convertIds, convertId, checkInMethod } = body

    // Verify service belongs to user's client
    const service = await db.service.findFirst({
      where: { id: serviceId, clientId: user.clientId }
    })

    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 })
    }

    // Single check-in
    if (convertId) {
      const attendance = await db.attendance.create({
        data: {
          convertId,
          serviceId,
          checkInMethod: checkInMethod || 'manual'
        }
      })

      // Update service actual count
      const count = await db.attendance.count({ where: { serviceId } })
      await db.service.update({
        where: { id: serviceId },
        data: { actualCount: count }
      })

      return NextResponse.json({ attendance, count })
    }

    // Bulk check-in
    if (convertIds && Array.isArray(convertIds)) {
      const results = []
      for (const id of convertIds) {
        try {
          const attendance = await db.attendance.create({
            data: {
              convertId: id,
              serviceId,
              checkInMethod: checkInMethod || 'manual'
            }
          })
          results.push({ convertId: id, success: true, attendance })
        } catch {
          results.push({ convertId: id, success: false })
        }
      }

      // Update service actual count
      const count = await db.attendance.count({ where: { serviceId } })
      await db.service.update({
        where: { id: serviceId },
        data: { actualCount: count }
      })

      return NextResponse.json({ results, count })
    }

    return NextResponse.json({ error: 'convertId or convertIds required' }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to record attendance' }, { status: 500 })
  }
}

// GET /api/attendance - Get attendance records
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const serviceId = searchParams.get('serviceId')
    const convertId = searchParams.get('convertId')
    const limit = parseInt(searchParams.get('limit') || '100')

    const where: any = { service: { clientId: user.clientId } }
    if (serviceId) where.serviceId = serviceId
    if (convertId) where.convertId = convertId

    const attendances = await db.attendance.findMany({
      where,
      include: {
        convert: { select: { id: true, firstName: true, lastName: true } },
        service: { select: { id: true, name: true, type: true, date: true } }
      },
      orderBy: { checkedInAt: 'desc' },
      take: limit
    })

    return NextResponse.json({ attendances })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 })
  }
}
