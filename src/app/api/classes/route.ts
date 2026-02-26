import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/classes - List foundation classes
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const active = searchParams.get('active')

    const where: any = { clientId: user.clientId }
    if (active === 'true') where.isActive = true

    const classes = await db.foundationClass.findMany({
      where,
      include: {
        _count: { select: { enrollments: true, sessions: true } },
        sessions: { orderBy: { sessionNumber: 'asc' }, take: 5 }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ classes })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch classes' }, { status: 500 })
  }
}

// POST /api/classes - Create foundation class
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { name, description, totalSessions, startDate, endDate } = body

    const foundationClass = await db.foundationClass.create({
      data: {
        clientId: user.clientId,
        name,
        description,
        totalSessions: totalSessions || 12,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null
      }
    })

    // Create default sessions
    for (let i = 1; i <= (totalSessions || 12); i++) {
      await db.classSession.create({
        data: {
          classId: foundationClass.id,
          sessionNumber: i,
          topic: `Session ${i}`
        }
      })
    }

    return NextResponse.json({ foundationClass })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create class' }, { status: 500 })
  }
}
