import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/voice-notes - List all voice notes
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const { searchParams } = new URL(request.url)
    const convertId = searchParams.get('convertId')
    const userId = searchParams.get('userId')

    const where: Record<string, unknown> = { clientId: user.clientId }
    if (convertId) where.convertId = convertId
    if (userId) where.userId = userId

    const voiceNotes = await db.voiceNote.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        convert: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      },
      take: 50
    })

    return NextResponse.json({ voiceNotes })
  } catch (error) {
    console.error('Error fetching voice notes:', error)
    return NextResponse.json({ error: 'Failed to fetch voice notes' }, { status: 500 })
  }
}

// POST /api/voice-notes - Create a new voice note
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const body = await request.json()
    const { convertId, audioUrl, duration, transcription, keywords, sentiment, urgency, actionItems } = body

    const voiceNote = await db.voiceNote.create({
      data: {
        clientId: user.clientId,
        convertId,
        userId: user.id,
        audioUrl,
        duration: duration || 0,
        transcription,
        keywords: keywords ? JSON.stringify(keywords) : null,
        sentiment,
        urgency,
        actionItems: actionItems ? JSON.stringify(actionItems) : null
      }
    })

    // Log activity
    await db.activityStream.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        convertId,
        entityType: 'VoiceNote',
        entityId: voiceNote.id,
        action: 'create',
        description: `Voice note recorded (${duration}s)`
      }
    })

    return NextResponse.json({ voiceNote })
  } catch (error) {
    console.error('Error creating voice note:', error)
    return NextResponse.json({ error: 'Failed to create voice note' }, { status: 500 })
  }
}
