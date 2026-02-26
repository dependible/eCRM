import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'

// AI Service base URL
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001'

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const body = await request.json()
    const { text, context } = body
    
    // Forward request to AI service
    try {
      const response = await fetch(`${AI_SERVICE_URL}/api/v1/sentiment/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, context }),
      })

      if (response.ok) {
        const data = await response.json()
        return NextResponse.json(data)
      }
    } catch (e) {
      // AI service unavailable
    }

    // Return rule-based sentiment if AI service unavailable
    return NextResponse.json(getRuleBasedSentiment(text))
  } catch (error) {
    console.error('Sentiment analysis error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function getRuleBasedSentiment(text: string) {
  const lowerText = text.toLowerCase()
  
  // Simple rule-based sentiment
  const positiveWords = ['thank', 'grateful', 'blessed', 'happy', 'love', 'excited', 'great', 'wonderful', 'amazing']
  const negativeWords = ['sad', 'angry', 'frustrated', 'disappointed', 'hurt', 'worried', 'problem', 'issue']
  const distressWords = ['help', 'emergency', 'crisis', 'hopeless', 'suicide', 'abuse', 'danger']
  
  let score = 0
  let hasDistress = false
  
  positiveWords.forEach(word => {
    if (lowerText.includes(word)) score += 0.15
  })
  
  negativeWords.forEach(word => {
    if (lowerText.includes(word)) score -= 0.15
  })
  
  distressWords.forEach(word => {
    if (lowerText.includes(word)) {
      hasDistress = true
      score -= 0.3
    }
  })
  
  score = Math.max(-1, Math.min(1, score))
  
  let label = 'neutral'
  if (score >= 0.3) label = 'positive'
  else if (score <= -0.3) label = hasDistress ? 'distressed' : 'negative'
  else if (hasDistress) label = 'distressed'
  
  const emotions: string[] = []
  if (lowerText.includes('thank') || lowerText.includes('grateful')) emotions.push('gratitude')
  if (lowerText.includes('joy') || lowerText.includes('happy')) emotions.push('joy')
  if (lowerText.includes('worry') || lowerText.includes('anxious')) emotions.push('fear')
  if (lowerText.includes('sad')) emotions.push('sadness')
  
  return {
    text: text,
    sentiment_score: score,
    sentiment_label: label,
    emotion_tags: emotions,
    urgency_flag: hasDistress,
    urgency_level: hasDistress ? 'high' : null,
    confidence: 0.75,
  }
}
