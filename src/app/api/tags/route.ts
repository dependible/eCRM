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
    const tags = await db.convertTag.findMany({
      where: { clientId: user.clientId },
      include: {
        _count: { select: { converts: true } }
      },
      orderBy: { name: 'asc' }
    })

    const formattedTags = tags.map(t => ({
      ...t,
      _count: { converts: t._count.converts }
    }))

    return NextResponse.json({ tags: formattedTags })
  } catch (error) {
    console.error('Get tags error:', error)
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 })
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

    const tag = await db.convertTag.create({
      data: {
        clientId: user.clientId,
        name: body.name,
        color: body.color || '#10B981'
      }
    })

    return NextResponse.json({ tag })
  } catch (error) {
    console.error('Create tag error:', error)
    return NextResponse.json({ error: 'Failed to create tag' }, { status: 500 })
  }
}
