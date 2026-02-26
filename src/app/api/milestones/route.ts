import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'


// GET /api/milestones - List milestones
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    const where: any = { clientId: user.clientId, isActive: true }
    if (category) where.category = category

    const milestones = await db.milestone.findMany({
      where,
      orderBy: [{ category: 'asc' }, { sequence: 'asc' }]
    })

    return NextResponse.json({ milestones })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch milestones' }, { status: 500 })
  }
}

// POST /api/milestones - Create milestone
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { name, category, sequence, description } = body

    const milestone = await db.milestone.create({
      data: {
        clientId: user.clientId,
        name,
        category,
        sequence: sequence || 0,
        description
      }
    })

    return NextResponse.json({ milestone })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create milestone' }, { status: 500 })
  }
}
