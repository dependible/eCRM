import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/playbooks - List all playbooks
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const convertId = searchParams.get('convertId')

    const where: Record<string, unknown> = { clientId: user.clientId, isActive: true }
    if (category) where.category = category

    const playbooks = await db.playbook.findMany({
      where,
      include: {
        steps: { orderBy: { order: 'asc' } },
        _count: { select: { executions: true } }
      },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }]
    })

    // If convertId provided, get applicable playbooks
    if (convertId) {
      const convert = await db.convert.findUnique({
        where: { id: convertId },
        include: { convertTags: true }
      })

      if (convert) {
        // Filter playbooks based on target conditions
        const applicable = playbooks.filter(pb => {
          const targetStages = pb.targetStages ? JSON.parse(pb.targetStages) : null
          const targetTags = pb.targetTags ? JSON.parse(pb.targetTags) : null

          if (targetStages && !targetStages.includes(convert.stage)) return false
          if (targetTags && !convert.convertTags.some(ct => targetTags.includes(ct.tagId))) return false
          
          return true
        })

        return NextResponse.json({ playbooks: applicable })
      }
    }

    return NextResponse.json({ playbooks })
  } catch (error) {
    console.error('Error fetching playbooks:', error)
    return NextResponse.json({ error: 'Failed to fetch playbooks' }, { status: 500 })
  }
}

// POST /api/playbooks - Create a new playbook
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult
    const body = await request.json()
    const { 
      name, 
      description, 
      category, 
      targetStages, 
      targetTags, 
      targetScore, 
      steps 
    } = body

    const playbook = await db.playbook.create({
      data: {
        clientId: user.clientId,
        name,
        description,
        category,
        targetStages: targetStages ? JSON.stringify(targetStages) : null,
        targetTags: targetTags ? JSON.stringify(targetTags) : null,
        targetScore: targetScore ? JSON.stringify(targetScore) : null,
        steps: steps ? {
          create: steps.map((step: any, index: number) => ({
            order: index + 1,
            title: step.title,
            description: step.description || '',
            instructions: step.instructions || '',
            actionType: step.actionType,
            actionConfig: step.actionConfig ? JSON.stringify(step.actionConfig) : null,
            estimatedTime: step.estimatedTime,
            isRequired: step.isRequired ?? true
          }))
        } : undefined
      },
      include: { steps: { orderBy: { order: 'asc' } } }
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        action: 'create',
        entityType: 'Playbook',
        entityId: playbook.id,
        changes: JSON.stringify({ name: playbook.name }),
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    return NextResponse.json({ playbook })
  } catch (error) {
    console.error('Error creating playbook:', error)
    return NextResponse.json({ error: 'Failed to create playbook' }, { status: 500 })
  }
}
