import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'


// GET /api/templates - List message templates
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')

    const where: any = { clientId: user.clientId, isActive: true }
    if (type) where.type = type

    const templates = await db.messageTemplate.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ templates })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 })
  }
}

// POST /api/templates - Create message template
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { name, type, subject, content, variables } = body

    const template = await db.messageTemplate.create({
      data: {
        clientId: user.clientId,
        name,
        type,
        subject,
        content,
        variables: JSON.stringify(variables || [])
      }
    })

    return NextResponse.json({ template })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create template' }, { status: 500 })
  }
}
