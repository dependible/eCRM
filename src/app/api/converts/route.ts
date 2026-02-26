import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ConvertStage } from '@prisma/client'
import { requireAuth } from '@/lib/auth'
import { onConvertCreated } from '@/services/webhookDispatcher'

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult
    const { searchParams } = new URL(request.url)
    const stage = searchParams.get('stage')
    const source = searchParams.get('source')
    const health = searchParams.get('health')
    const search = searchParams.get('search')
    
    const where: any = { clientId: user.clientId }
    
    if (stage && stage !== 'all') {
      where.stage = stage as ConvertStage
    }
    
    if (source && source !== 'all') {
      where.sourceId = source
    }
    
    if (health && health !== 'all') {
      const healthNum = parseInt(health)
      if (health === 'critical') {
        where.healthScore = { lt: 40 }
      } else if (health === 'atRisk') {
        where.healthScore = { gte: 40, lt: 60 }
      } else if (health === 'attention') {
        where.healthScore = { gte: 60, lt: 80 }
      } else if (health === 'healthy') {
        where.healthScore = { gte: 80 }
      }
    }
    
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } }
      ]
    }

    const converts = await db.convert.findMany({
      where,
      include: {
        source: { select: { id: true, name: true, color: true } },
        assignedWorker: { select: { id: true, name: true } },
        healthScores: {
          orderBy: { computedAt: 'desc' },
          take: 1
        },
        convertTags: {
          include: {
            tag: { select: { id: true, name: true, color: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 100
    })

    const formattedConverts = converts.map(c => ({
      ...c,
      tags: c.convertTags.map(ct => ct.tag),
      healthFactors: c.healthScores[0]?.factors ? JSON.parse(c.healthScores[0].factors) : null
    }))

    return NextResponse.json({ converts: formattedConverts })
  } catch (error) {
    console.error('Get converts error:', error)
    return NextResponse.json({ error: 'Failed to fetch converts' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult
    const body = await request.json()

    const convert = await db.convert.create({
      data: {
        clientId: user.clientId,
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email || null,
        phone: body.phone || null,
        gender: body.gender || null,
        sourceId: body.sourceId || null,
        stage: body.stage || ConvertStage.new,
        decisionType: body.decisionType || 'first_timer',
        healthScore: 50,
        assignedWorkerId: body.assignedWorkerId || user.id,
        notes: body.notes || null
      },
      include: {
        source: true,
        assignedWorker: { select: { id: true, name: true } }
      }
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        action: 'create',
        entityType: 'Convert',
        entityId: convert.id,
        changes: JSON.stringify({ firstName: convert.firstName, lastName: convert.lastName }),
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    // Fire outbound webhooks (non-blocking)
    onConvertCreated(user.clientId, {
      id:          convert.id,
      firstName:   convert.firstName,
      lastName:    convert.lastName,
      stage:       convert.stage,
      healthScore: convert.healthScore,
      createdAt:   convert.createdAt,
    }).catch(() => {})

    return NextResponse.json({ convert })
  } catch (error) {
    console.error('Create convert error:', error)
    return NextResponse.json({ error: 'Failed to create convert' }, { status: 500 })
  }
}
