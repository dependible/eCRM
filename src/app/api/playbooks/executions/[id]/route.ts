import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/playbooks/executions/[id] - Get execution details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const execution = await db.playbookExecution.findUnique({
      where: { id },
      include: {
        playbook: {
          include: { steps: { orderBy: { order: 'asc' } } }
        },
        convert: true,
        stepExecutions: {
          include: { step: true },
          orderBy: { step: { order: 'asc' } }
        }
      }
    })

    if (!execution) {
      return NextResponse.json({ error: 'Execution not found' }, { status: 404 })
    }

    return NextResponse.json({ execution })
  } catch (error) {
    console.error('Error fetching execution:', error)
    return NextResponse.json({ error: 'Failed to fetch execution' }, { status: 500 })
  }
}

// PUT /api/playbooks/executions/[id] - Update execution (complete/skip step)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { stepId, action, notes } = body

    // Get execution
    const execution = await db.playbookExecution.findUnique({
      where: { id },
      include: {
        playbook: { include: { steps: true } },
        stepExecutions: { include: { step: true } }
      }
    })

    if (!execution) {
      return NextResponse.json({ error: 'Execution not found' }, { status: 404 })
    }

    if (execution.status !== 'in_progress') {
      return NextResponse.json({ error: 'Execution is not in progress' }, { status: 400 })
    }

    // Find the step execution
    const stepExecution = execution.stepExecutions.find(se => se.stepId === stepId)
    if (!stepExecution) {
      return NextResponse.json({ error: 'Step not found in execution' }, { status: 404 })
    }

    // Update step execution
    const updatedStepExecution = await db.playbookStepExecution.update({
      where: { id: stepExecution.id },
      data: {
        status: action === 'skip' ? 'skipped' : 'completed',
        completedAt: new Date(),
        notes
      }
    })

    // Calculate current step progress
    const completedSteps = execution.stepExecutions.filter(
      se => se.status === 'completed' || se.status === 'skipped' || 
            (se.id === stepExecution.id && (action === 'complete' || action === 'skip'))
    ).length

    const totalSteps = execution.stepExecutions.length
    const allComplete = completedSteps >= totalSteps

    // Update execution
    const updatedExecution = await db.playbookExecution.update({
      where: { id },
      data: {
        currentStep: completedSteps,
        status: allComplete ? 'completed' : 'in_progress',
        completedAt: allComplete ? new Date() : null,
        notes: notes ? notes : execution.notes
      },
      include: {
        playbook: true,
        stepExecutions: {
          include: { step: true },
          orderBy: { step: { order: 'asc' } }
        }
      }
    })

    return NextResponse.json({ 
      execution: updatedExecution,
      progress: {
        completed: completedSteps,
        total: totalSteps,
        percentage: Math.round((completedSteps / totalSteps) * 100)
      }
    })
  } catch (error) {
    console.error('Error updating execution:', error)
    return NextResponse.json({ error: 'Failed to update execution' }, { status: 500 })
  }
}

// DELETE /api/playbooks/executions/[id] - Cancel execution
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const execution = await db.playbookExecution.update({
      where: { id },
      data: { status: 'cancelled', completedAt: new Date() }
    })

    return NextResponse.json({ execution, message: 'Execution cancelled' })
  } catch (error) {
    console.error('Error cancelling execution:', error)
    return NextResponse.json({ error: 'Failed to cancel execution' }, { status: 500 })
  }
}
