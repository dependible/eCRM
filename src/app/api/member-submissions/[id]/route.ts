import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// PUT /api/member-submissions/[id] - Process a submission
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
    const body = await request.json()
    const { action, sequenceId } = body
    const { id } = await params

    const submission = await db.memberSubmission.findFirst({
      where: { id, clientId: user.clientId }
    })

    if (!submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    if (submission.status !== 'pending') {
      return NextResponse.json({ error: 'Submission already processed' }, { status: 400 })
    }

    if (action === 'approve') {
      // Get a default worker for assignment
      const defaultWorker = await db.user.findFirst({
        where: { clientId: user.clientId, isActive: true }
      })

      // Create convert
      const convert = await db.convert.create({
        data: {
          clientId: user.clientId,
          firstName: submission.convertFirstName,
          lastName: submission.convertLastName,
          phone: submission.convertPhone,
          whatsapp: submission.convertWhatsapp,
          email: submission.convertEmail,
          address: submission.convertAddress,
          notes: submission.convertNotes,
          stage: 'new',
          healthScore: 50,
          assignedWorkerId: defaultWorker?.id
        }
      })

      // Enroll in sequence if specified
      if (sequenceId) {
        await db.sequenceEnrollment.create({
          data: {
            sequenceId,
            convertId: convert.id,
            status: 'active'
          }
        })
      }

      // Update submission
      const updated = await db.memberSubmission.update({
        where: { id },
        data: {
          status: 'processed',
          convertId: convert.id,
          processedAt: new Date()
        }
      })

      // Log activity
      await db.activityStream.create({
        data: {
          clientId: user.clientId,
          entityType: 'Convert',
          entityId: convert.id,
          action: 'create',
          description: `New convert created from member submission by ${submission.submitterName}`,
          isPublic: true
        }
      })

      return NextResponse.json({ submission: updated, convert })
    } else if (action === 'reject') {
      const updated = await db.memberSubmission.update({
        where: { id },
        data: {
          status: 'rejected',
          processedAt: new Date()
        }
      })

      return NextResponse.json({ submission: updated })
    } else {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }
  } catch (error) {
    console.error('Error processing submission:', error)
    return NextResponse.json({ error: 'Failed to process submission' }, { status: 500 })
  }
}

// DELETE /api/member-submissions/[id] - Delete a submission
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

    await db.memberSubmission.delete({
      where: { id, clientId: user.clientId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting submission:', error)
    return NextResponse.json({ error: 'Failed to delete submission' }, { status: 500 })
  }
}
