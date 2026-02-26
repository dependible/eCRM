import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/playbooks/executions - List executions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const clientId = searchParams.get('clientId')
    const userId = searchParams.get('userId')
    const status = searchParams.get('status')

    const client = clientId 
      ? await db.client.findUnique({ where: { id: clientId } })
      : await db.client.findFirst()

    if (!client) {
      return NextResponse.json({ executions: [] })
    }

    const where: Record<string, unknown> = { clientId: client.id }
    if (userId) where.userId = userId
    if (status) where.status = status

    const executions = await db.playbookExecution.findMany({
      where,
      include: {
        playbook: { select: { id: true, name: true, category: true } },
        convert: { select: { id: true, firstName: true, lastName: true, phone: true } },
        stepExecutions: {
          include: { step: true },
          orderBy: { step: { order: 'asc' } }
        }
      },
      orderBy: { startedAt: 'desc' },
      take: 50
    })

    return NextResponse.json({ executions })
  } catch (error) {
    console.error('Error fetching executions:', error)
    return NextResponse.json({ error: 'Failed to fetch executions' }, { status: 500 })
  }
}

// POST /api/playbooks/executions - Start a new playbook execution
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, playbookId, convertId, userId } = body

    const client = clientId 
      ? await db.client.findUnique({ where: { id: clientId } })
      : await db.client.findFirst()

    if (!client) {
      return NextResponse.json({ error: 'No client found' }, { status: 400 })
    }

    // Get playbook with steps
    const playbook = await db.playbook.findUnique({
      where: { id: playbookId },
      include: { steps: { orderBy: { order: 'asc' } } }
    })

    if (!playbook) {
      return NextResponse.json({ error: 'Playbook not found' }, { status: 404 })
    }

    // Check if there's already an active execution for this convert/playbook
    const existing = await db.playbookExecution.findFirst({
      where: {
        playbookId,
        convertId,
        status: 'in_progress'
      }
    })

    if (existing) {
      return NextResponse.json({ 
        error: 'An active execution already exists for this convert',
        execution: existing 
      }, { status: 400 })
    }

    // Create execution with step executions
    const execution = await db.playbookExecution.create({
      data: {
        clientId: client.id,
        playbookId,
        convertId,
        userId,
        status: 'in_progress',
        currentStep: 0,
        stepExecutions: {
          create: playbook.steps.map(step => ({
            stepId: step.id,
            status: 'pending'
          }))
        }
      },
      include: {
        playbook: true,
        stepExecutions: {
          include: { step: true },
          orderBy: { step: { order: 'asc' } }
        }
      }
    })

    return NextResponse.json({ execution })
  } catch (error) {
    console.error('Error starting execution:', error)
    return NextResponse.json({ error: 'Failed to start execution' }, { status: 500 })
  }
}
