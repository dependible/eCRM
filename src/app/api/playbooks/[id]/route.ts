import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/playbooks/[id] - Get a single playbook
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult
    const { id } = await params

    const playbook = await db.playbook.findUnique({
      where: { id, clientId: user.clientId },
      include: {
        steps: { orderBy: { order: 'asc' } },
        _count: { select: { executions: true } }
      }
    })

    if (!playbook) {
      return NextResponse.json({ error: 'Playbook not found' }, { status: 404 })
    }

    // Parse JSON fields
    const result = {
      ...playbook,
      targetStages: playbook.targetStages ? JSON.parse(playbook.targetStages) : null,
      targetTags: playbook.targetTags ? JSON.parse(playbook.targetTags) : null,
      targetScore: playbook.targetScore ? JSON.parse(playbook.targetScore) : null,
      steps: playbook.steps.map(s => ({
        ...s,
        actionConfig: s.actionConfig ? JSON.parse(s.actionConfig) : null
      }))
    }

    return NextResponse.json({ playbook: result })
  } catch (error) {
    console.error('Error fetching playbook:', error)
    return NextResponse.json({ error: 'Failed to fetch playbook' }, { status: 500 })
  }
}

// PUT /api/playbooks/[id] - Update a playbook
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult
    const { id } = await params

    const body = await request.json()
    const { 
      name, 
      description, 
      category, 
      targetStages, 
      targetTags, 
      targetScore, 
      isActive,
      isDefault,
      steps 
    } = body

    // Check if playbook exists
    const existing = await db.playbook.findUnique({
      where: { id, clientId: user.clientId },
      include: { steps: true }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Playbook not found' }, { status: 404 })
    }

    // Update playbook
    const playbook = await db.playbook.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        description: description ?? existing.description,
        category: category ?? existing.category,
        targetStages: targetStages !== undefined ? JSON.stringify(targetStages) : existing.targetStages,
        targetTags: targetTags !== undefined ? JSON.stringify(targetTags) : existing.targetTags,
        targetScore: targetScore !== undefined ? JSON.stringify(targetScore) : existing.targetScore,
        isActive: isActive ?? existing.isActive,
        isDefault: isDefault ?? existing.isDefault
      }
    })

    // Update steps if provided
    if (steps) {
      // Delete existing steps
      await db.playbookStep.deleteMany({
        where: { playbookId: id }
      })

      // Create new steps
      await db.playbookStep.createMany({
        data: steps.map((step: any, index: number) => ({
          playbookId: id,
          order: index + 1,
          title: step.title,
          description: step.description || '',
          instructions: step.instructions || '',
          actionType: step.actionType,
          actionConfig: step.actionConfig ? JSON.stringify(step.actionConfig) : null,
          estimatedTime: step.estimatedTime,
          isRequired: step.isRequired ?? true
        }))
      })
    }

    // Fetch updated playbook
    const result = await db.playbook.findUnique({
      where: { id },
      include: { steps: { orderBy: { order: 'asc' } } }
    })

    return NextResponse.json({ playbook: result })
  } catch (error) {
    console.error('Error updating playbook:', error)
    return NextResponse.json({ error: 'Failed to update playbook' }, { status: 500 })
  }
}

// DELETE /api/playbooks/[id] - Delete a playbook
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult
    const { id } = await params

    // Check if playbook exists
    const existing = await db.playbook.findUnique({
      where: { id, clientId: user.clientId }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Playbook not found' }, { status: 404 })
    }

    // Delete playbook (cascade will handle steps)
    await db.playbook.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting playbook:', error)
    return NextResponse.json({ error: 'Failed to delete playbook' }, { status: 500 })
  }
}
