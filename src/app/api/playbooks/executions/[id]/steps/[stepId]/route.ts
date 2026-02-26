import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PUT /api/playbooks/executions/[id]/steps/[stepId] - Update step execution status
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; stepId: string } }
) {
  try {
    const body = await request.json()
    const { status, notes } = body
    const { id: executionId, stepId } = params

    // Validate status
    if (!['pending', 'completed', 'skipped'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    // Get the step execution
    const stepExecution = await db.playbookStepExecution.findFirst({
      where: { id: stepId, executionId },
      include: { 
        step: true,
        execution: {
          include: { steps: { include: { step: true }, orderBy: { step: { order: 'asc' } } } }
        }
      }
    })

    if (!stepExecution) {
      return NextResponse.json({ error: 'Step execution not found' }, { status: 404 })
    }

    // Update step execution
    const updated = await db.playbookStepExecution.update({
      where: { id: stepId },
      data: {
        status,
        notes,
        completedAt: status !== 'pending' ? new Date() : null
      }
    })

    // Update the execution's current step
    const execution = stepExecution.execution
    const allSteps = execution.steps
    
    // Find the next pending step
    const currentIndex = allSteps.findIndex(s => s.id === stepId)
    let newCurrentStep = execution.currentStep
    
    if (status === 'completed' || status === 'skipped') {
      // Move to next step
      const nextStep = allSteps.find((s, idx) => idx > currentIndex && s.status === 'pending')
      if (nextStep) {
        newCurrentStep = allSteps.findIndex(s => s.id === nextStep.id)
      } else {
        // All steps completed - mark execution as completed
        await db.playbookExecution.update({
          where: { id: executionId },
          data: {
            status: 'completed',
            completedAt: new Date(),
            currentStep: allSteps.length - 1
          }
        })

        // Log activity
        await db.activityStream.create({
          data: {
            clientId: execution.execution.clientId || '',
            entityType: 'PlaybookExecution',
            entityId: executionId,
            action: 'complete',
            description: `Playbook "${execution.execution.playbook?.name || 'Unknown'}" completed`,
            isPublic: true
          }
        })
      }
    }

    // Update execution current step if needed
    if (newCurrentStep !== execution.currentStep && status !== 'pending') {
      await db.playbookExecution.update({
        where: { id: executionId },
        data: { currentStep: newCurrentStep }
      })
    }

    return NextResponse.json({ stepExecution: updated })
  } catch (error) {
    console.error('Error updating step execution:', error)
    return NextResponse.json({ error: 'Failed to update step execution' }, { status: 500 })
  }
}
