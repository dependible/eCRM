import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001'

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const body = await request.json()
    const { convert_id, message_type, tone, channel } = body
    
    try {
      const response = await fetch(`${AI_SERVICE_URL}/api/v1/messages/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ convert_id, message_type, tone, channel }),
      })

      if (response.ok) {
        const data = await response.json()
        return NextResponse.json(data)
      }
    } catch (e) {
      // AI service unavailable
    }

    return NextResponse.json(getTemplateMessage(message_type, tone))
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function getTemplateMessage(type: string, tone: string) {
  const templates: Record<string, Record<string, string>> = {
    welcome: {
      warm: "Hello {firstName}! 🙏 We're so glad you visited {churchName}. We'd love to stay connected and support you on your spiritual journey!",
      professional: "Dear {firstName}, Thank you for visiting {churchName}. We look forward to welcoming you again.",
    },
    follow_up: {
      warm: "Hi {firstName}! We missed you at service and wanted to check in. Everything okay? 💙",
      professional: "Dear {firstName}, We noticed your absence. We hope all is well.",
    },
    class_invite: {
      warm: "Hey {firstName}! 📚 Our Foundation Class is starting soon - we'd love for you to join!",
      professional: "Dear {firstName}, We invite you to enroll in our Foundation Class.",
    }
  }
  
  const message = templates[type]?.[tone] || templates.follow_up.warm
  
  return {
    message,
    channel: 'whatsapp',
    character_count: message.length,
    variables_used: ['{firstName}', '{churchName}'],
    alternative_versions: []
  }
}
