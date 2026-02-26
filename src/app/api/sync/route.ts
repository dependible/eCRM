import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'


// GET /api/sync - Get changes since timestamp for offline sync
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const since = searchParams.get('since')
    const types = searchParams.get('types')?.split(',') || ['converts', 'tasks', 'interactions']

    const sinceDate = since ? new Date(since) : new Date(0)
    const clientId = user.clientId
    const result: Record<string, any[]> = {}

    // Get converts
    if (types.includes('converts')) {
      result.converts = await db.convert.findMany({
        where: { clientId, updatedAt: { gt: sinceDate } },
        include: {
          source: { select: { id: true, name: true } },
          tags: { include: { tag: true } }
        }
      })
    }

    // Get tasks
    if (types.includes('tasks')) {
      result.tasks = await db.task.findMany({
        where: { clientId, updatedAt: { gt: sinceDate } },
        include: {
          convert: { select: { id: true, firstName: true, lastName: true } },
          taskType: { select: { id: true, name: true } }
        }
      })
    }

    // Get interactions
    if (types.includes('interactions')) {
      result.interactions = await db.interaction.findMany({
        where: { clientId, createdAt: { gt: sinceDate } },
        include: {
          convert: { select: { id: true, firstName: true, lastName: true } }
        },
        take: 500
      })
    }

    // Get alerts
    if (types.includes('alerts')) {
      result.alerts = await db.alert.findMany({
        where: { clientId, createdAt: { gt: sinceDate } },
        include: {
          convert: { select: { id: true, firstName: true, lastName: true, healthScore: true } }
        }
      })
    }

    // Get services
    if (types.includes('services')) {
      result.services = await db.service.findMany({
        where: { clientId, updatedAt: { gt: sinceDate } }
      })
    }

    return NextResponse.json({
      syncedAt: new Date().toISOString(),
      ...result
    })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to sync data' }, { status: 500 })
  }
}

// POST /api/sync - Push offline changes
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { changes } = body

    const clientId = user.clientId
    const results = {
      created: 0,
      updated: 0,
      failed: 0,
      errors: [] as string[]
    }

    // Process interactions created offline
    if (changes.interactions) {
      for (const interaction of changes.interactions) {
        try {
          await db.interaction.create({
            data: {
              clientId,
              convertId: interaction.convertId,
              userId: interaction.userId || user.id,
              channel: interaction.channel,
              direction: interaction.direction,
              content: interaction.content,
              createdAt: new Date(interaction.createdAt)
            }
          })
          results.created++
        } catch (error) {
          results.failed++
          results.errors.push(`Interaction ${interaction.id}: ${error}`)
        }
      }
    }

    // Process task completions
    if (changes.taskCompletions) {
      for (const completion of changes.taskCompletions) {
        try {
          await db.task.update({
            where: { id: completion.taskId, clientId },
            data: {
              status: 'completed',
              completedAt: new Date(completion.completedAt),
              notes: completion.notes
            }
          })
          results.updated++
        } catch (error) {
          results.failed++
          results.errors.push(`Task ${completion.taskId}: ${error}`)
        }
      }
    }

    // Process attendance
    if (changes.attendances) {
      for (const attendance of changes.attendances) {
        try {
          await db.attendance.create({
            data: {
              convertId: attendance.convertId,
              serviceId: attendance.serviceId,
              checkInMethod: attendance.checkInMethod || 'manual'
            }
          })
          results.created++
        } catch (error) {
          results.failed++
          results.errors.push(`Attendance: ${error}`)
        }
      }
    }

    return NextResponse.json({ success: true, results })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process sync' }, { status: 500 })
  }
}
