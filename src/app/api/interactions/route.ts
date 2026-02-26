import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001'

/** Lightweight rule-based sentiment (-1 to 1) used when AI service is down */
function quickSentiment(text: string): number {
  const t = text.toLowerCase()
  const pos = ['thank', 'blessed', 'happy', 'love', 'great', 'wonderful', 'excited', 'praise', 'glory']
  const neg = ['sad', 'angry', 'frustrated', 'hurt', 'worried', 'problem', 'issue', 'absent', 'missed']
  let score = 0
  pos.forEach((w) => { if (t.includes(w)) score += 0.15 })
  neg.forEach((w) => { if (t.includes(w)) score -= 0.15 })
  return Math.max(-1, Math.min(1, score))
}

/** Auto-detect sentiment for free-text content. Returns score or null. */
async function autoSentiment(content: string): Promise<number | null> {
  if (!content || content.trim().length < 10) return null
  try {
    const res = await fetch(`${AI_SERVICE_URL}/api/v1/sentiment/analyze`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ text: content }),
      signal:  AbortSignal.timeout(3000),
    })
    if (res.ok) {
      const data = await res.json()
      return typeof data.sentiment_score === 'number' ? data.sentiment_score : null
    }
  } catch {
    // AI service unavailable — use rule-based fallback
  }
  return quickSentiment(content)
}

// GET /api/interactions - List interactions
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const convertId = searchParams.get('convertId')
    const channel = searchParams.get('channel')
    const limit = parseInt(searchParams.get('limit') || '50')

    const where: any = { clientId: user.clientId }
    if (convertId) where.convertId = convertId
    if (channel) where.channel = channel

    const interactions = await db.interaction.findMany({
      where,
      include: {
        convert: { select: { id: true, firstName: true, lastName: true } },
        user: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    return NextResponse.json({ interactions })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch interactions' }, { status: 500 })
  }
}

// POST /api/interactions - Create interaction (log communication)
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { convertId, channel, direction, content, sentiment, metadata, duration } = body

    // Auto-detect sentiment when not provided
    let resolvedSentiment = sentiment ?? null
    if (resolvedSentiment === undefined || resolvedSentiment === null) {
      if (content && typeof content === 'string') {
        resolvedSentiment = await autoSentiment(content)
      }
    }

    const interaction = await db.interaction.create({
      data: {
        clientId: user.clientId,
        convertId,
        userId: user.id,
        channel,
        direction: direction || 'outbound',
        content,
        sentiment: resolvedSentiment,
        metadata: metadata ? JSON.stringify(metadata) : null,
        duration
      }
    })

    return NextResponse.json({ interaction })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create interaction' }, { status: 500 })
  }
}
