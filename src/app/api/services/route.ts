import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { randomBytes } from 'crypto'
import { requireAuth } from '@/lib/auth'

// GET /api/services - List services
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const upcoming = searchParams.get('upcoming') === 'true'

    const where: any = { clientId: user.clientId }
    if (type) where.type = type
    if (upcoming) where.date = { gte: new Date() }

    const services = await db.service.findMany({
      where,
      include: {
        _count: { select: { attendances: true } }
      },
      orderBy: { date: upcoming ? 'asc' : 'desc' },
      take: 20
    })

    return NextResponse.json({ services })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 })
  }
}

// POST /api/services - Create service
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { name, type, date, expectedCount, notes } = body

    // Generate QR code for check-in
    const qrCode = randomBytes(16).toString('hex')

    const service = await db.service.create({
      data: {
        clientId: user.clientId,
        name,
        type: type || 'sunday',
        date: new Date(date),
        expectedCount,
        qrCode,
        notes
      }
    })

    return NextResponse.json({ service })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create service' }, { status: 500 })
  }
}
