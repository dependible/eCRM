import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const sources = await db.convertSource.findMany({
      where: { clientId: user.clientId },
      include: {
        _count: { select: { converts: true } }
      },
      orderBy: { name: 'asc' }
    })

    return NextResponse.json({ sources })
  } catch (error) {
    console.error('Get sources error:', error)
    return NextResponse.json({ error: 'Failed to fetch sources' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()

    const source = await db.convertSource.create({
      data: {
        clientId: user.clientId,
        name: body.name,
        description: body.description || null,
        color: body.color || '#3B82F6',
        icon: body.icon || null
      }
    })

    return NextResponse.json({ source })
  } catch (error) {
    console.error('Create source error:', error)
    return NextResponse.json({ error: 'Failed to create source' }, { status: 500 })
  }
}
