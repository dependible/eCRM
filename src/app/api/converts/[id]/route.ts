import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ConvertStage } from '@prisma/client'
import { requireAuth } from '@/lib/auth'
import { onConvertStageChanged } from '@/services/webhookDispatcher'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params
    
    const convert = await db.convert.findUnique({
      where: { id, clientId: user.clientId },
      include: {
        source: true,
        assignedWorker: { select: { id: true, name: true, email: true, avatar: true } },
        healthScores: {
          orderBy: { computedAt: 'desc' },
          take: 10
        },
        convertTags: {
          include: { tag: true }
        },
        interactions: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 20
        },
        tasks: {
          include: { taskType: true },
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        alerts: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        attendances: {
          orderBy: { checkedInAt: 'desc' },
          take: 10
        }
      }
    })

    if (!convert) {
      return NextResponse.json({ error: 'Convert not found' }, { status: 404 })
    }

    const formattedConvert = {
      ...convert,
      tags: convert.convertTags.map(ct => ct.tag),
      healthFactors: convert.healthScores[0]?.factors ? JSON.parse(convert.healthScores[0].factors) : null
    }

    return NextResponse.json({ convert: formattedConvert })
  } catch (error) {
    console.error('Get convert error:', error)
    return NextResponse.json({ error: 'Failed to fetch convert' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params
    const body = await request.json()
    
    const updateData: any = {}
    
    if (body.firstName) updateData.firstName = body.firstName
    if (body.lastName) updateData.lastName = body.lastName
    if (body.email !== undefined) updateData.email = body.email
    if (body.phone !== undefined) updateData.phone = body.phone
    if (body.gender) updateData.gender = body.gender
    if (body.sourceId !== undefined) updateData.sourceId = body.sourceId
    if (body.stage) updateData.stage = body.stage as ConvertStage
    if (body.notes !== undefined) updateData.notes = body.notes
    if (body.healthScore !== undefined) updateData.healthScore = body.healthScore

    // Fetch previous stage for webhook
    const before = body.stage
      ? await db.convert.findFirst({ where: { id, clientId: user.clientId }, select: { stage: true, firstName: true, lastName: true } })
      : null

    const convert = await db.convert.update({
      where: { id, clientId: user.clientId },
      data: updateData,
      include: {
        source: true,
        assignedWorker: { select: { id: true, name: true } }
      }
    })

    // Fire stage-changed webhook (non-blocking)
    if (body.stage && before && before.stage !== body.stage) {
      onConvertStageChanged(user.clientId, {
        convertId: convert.id,
        firstName: convert.firstName,
        lastName:  convert.lastName,
        fromStage: before.stage,
        toStage:   body.stage,
      }).catch(() => {})
    }

    return NextResponse.json({ convert })
  } catch (error) {
    console.error('Update convert error:', error)
    return NextResponse.json({ error: 'Failed to update convert' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { id } = await params
    
    await db.convert.delete({ where: { id, clientId: user.clientId } })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete convert error:', error)
    return NextResponse.json({ error: 'Failed to delete convert' }, { status: 500 })
  }
}
