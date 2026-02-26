import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/voice-notes/[id] - Get a single voice note
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const voiceNote = await db.voiceNote.findUnique({
      where: { id },
      include: {
        convert: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true
          }
        }
      }
    })

    if (!voiceNote) {
      return NextResponse.json({ error: 'Voice note not found' }, { status: 404 })
    }

    return NextResponse.json({ voiceNote })
  } catch (error) {
    console.error('Error fetching voice note:', error)
    return NextResponse.json({ error: 'Failed to fetch voice note' }, { status: 500 })
  }
}

// PUT /api/voice-notes/[id] - Update a voice note (e.g., add transcription)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    
    const updateData: Record<string, unknown> = {}
    
    if (body.transcription) updateData.transcription = body.transcription
    if (body.keywords) updateData.keywords = JSON.stringify(body.keywords)
    if (body.sentiment !== undefined) updateData.sentiment = body.sentiment
    if (body.urgency) updateData.urgency = body.urgency
    if (body.actionItems) updateData.actionItems = JSON.stringify(body.actionItems)

    const voiceNote = await db.voiceNote.update({
      where: { id },
      data: updateData
    })

    return NextResponse.json({ voiceNote })
  } catch (error) {
    console.error('Error updating voice note:', error)
    return NextResponse.json({ error: 'Failed to update voice note' }, { status: 500 })
  }
}

// DELETE /api/voice-notes/[id] - Delete a voice note
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    await db.voiceNote.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting voice note:', error)
    return NextResponse.json({ error: 'Failed to delete voice note' }, { status: 500 })
  }
}
