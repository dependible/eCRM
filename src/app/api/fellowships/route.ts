import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'


// GET /api/fellowships - List fellowships
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const fellowships = await db.fellowship.findMany({
      where: { clientId: user.clientId },
      include: {
        _count: { select: { members: true } },
        members: {
          include: {
            convert: { select: { id: true, firstName: true, lastName: true } }
          },
          take: 5
        }
      },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json({ fellowships })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch fellowships' }, { status: 500 })
  }
}

// POST /api/fellowships - Create fellowship
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { name, location, leaderId, meetingDay, meetingTime, capacity, latitude, longitude } = body

    const fellowship = await db.fellowship.create({
      data: {
        clientId: user.clientId,
        name,
        location,
        leaderId,
        meetingDay,
        meetingTime,
        capacity,
        latitude,
        longitude
      }
    })

    return NextResponse.json({ fellowship })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create fellowship' }, { status: 500 })
  }
}
