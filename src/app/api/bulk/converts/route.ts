import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ConvertStage } from '@prisma/client'
import { requireAuth } from '@/lib/auth'


// POST /api/bulk/converts - Bulk operations on converts
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { operation, convertIds, data } = body

    if (!convertIds || !Array.isArray(convertIds) || convertIds.length === 0) {
      return NextResponse.json({ error: 'convertIds array is required' }, { status: 400 })
    }

    const clientId = user.clientId
    let result = { success: true, affected: 0 }

    switch (operation) {
      case 'change_stage':
        // Bulk stage change
        result.affected = await db.convert.updateMany({
          where: { id: { in: convertIds }, clientId },
          data: { stage: data.stage as ConvertStage }
        }).then(r => r.count)

        // Create stage history records
        for (const id of convertIds) {
          await db.convertStageHistory.create({
            data: {
              convertId: id,
              toStage: data.stage as ConvertStage,
              reason: data.reason || 'Bulk stage change'
            }
          })
        }
        break

      case 'assign_worker':
        result.affected = await db.convert.updateMany({
          where: { id: { in: convertIds }, clientId },
          data: { assignedWorkerId: data.workerId }
        }).then(r => r.count)
        break

      case 'assign_mentor':
        result.affected = await db.convert.updateMany({
          where: { id: { in: convertIds }, clientId },
          data: { assignedMentorId: data.mentorId }
        }).then(r => r.count)
        break

      case 'add_tag':
        // Add tag to multiple converts
        for (const id of convertIds) {
          try {
            await db.convertTagAssignment.create({
              data: { convertId: id, tagId: data.tagId }
            })
            result.affected++
          } catch {
            // Already has tag
          }
        }
        break

      case 'remove_tag':
        result.affected = await db.convertTagAssignment.deleteMany({
          where: {
            convertId: { in: convertIds },
            tagId: data.tagId
          }
        }).then(r => r.count)
        break

      case 'delete':
        // Soft delete - mark as inactive
        result.affected = await db.convert.updateMany({
          where: { id: { in: convertIds }, clientId },
          data: { stage: ConvertStage.inactive }
        }).then(r => r.count)
        break

      case 'export':
        // Export converts data
        const converts = await db.convert.findMany({
          where: { id: { in: convertIds }, clientId },
          include: {
            source: true,
            assignedWorker: { select: { id: true, name: true } },
            tags: { include: { tag: true } }
          }
        })
        return NextResponse.json({ converts })

      default:
        return NextResponse.json({ error: 'Unknown operation' }, { status: 400 })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Bulk operation error:', error)
    return NextResponse.json({ error: 'Failed to perform bulk operation' }, { status: 500 })
  }
}
