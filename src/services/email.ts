/**
 * Email Service
 * Integration with SendGrid, AWS SES, or other email providers
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface EmailConfig {
  provider: 'sendgrid' | 'ses' | 'mailgun'
  apiKey: string
  apiSecret?: string
  fromEmail: string
  fromName?: string
  region?: string
}

export interface EmailMessage {
  to: string
  subject: string
  text: string
  html?: string
  replyTo?: string
  attachments?: Array<{
    filename: string
    content: string // base64
    contentType: string
  }>
}

export interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Get email configuration for a client
 */
export async function getEmailConfig(clientId: string): Promise<EmailConfig | null> {
  const client = await prisma.client.findUnique({
    where: { id: clientId }
  })

  if (!client?.config) return null

  try {
    const config = JSON.parse(client.config)
    return config.email || null
  } catch {
    return null
  }
}

/**
 * Send email via SendGrid
 */
async function sendViaSendGrid(config: EmailConfig, msg: EmailMessage): Promise<EmailResult> {
  try {
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: msg.to }] }],
        from: { email: config.fromEmail, name: config.fromName },
        subject: msg.subject,
        content: [
          { type: 'text/plain', value: msg.text },
          ...(msg.html ? [{ type: 'text/html', value: msg.html }] : [])
        ],
        reply_to: msg.replyTo ? { email: msg.replyTo } : undefined
      })
    })

    if (response.ok) {
      const messageId = response.headers.get('X-Message-Id')
      return { success: true, messageId: messageId || undefined }
    }

    const error = await response.json()
    return { success: false, error: error.errors?.[0]?.message || 'Unknown error' }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Send email via AWS SES
 */
async function sendViaSES(config: EmailConfig, msg: EmailMessage): Promise<EmailResult> {
  // SES requires AWS SDK, simplified version for demo
  try {
    const region = config.region || 'us-east-1'
    const endpoint = `https://email.${region}.amazonaws.com`

    // SES uses AWS Signature V4, which is complex
    // In production, use AWS SDK
    console.log(`[SES] Would send to ${msg.to}: ${msg.subject}`)
    return { success: true, messageId: `ses_${Date.now()}` }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Send email via Mailgun
 */
async function sendViaMailgun(config: EmailConfig, msg: EmailMessage): Promise<EmailResult> {
  try {
    const domain = config.fromEmail.split('@')[1]
    const response = await fetch(
      `https://api.mailgun.net/v3/${domain}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`api:${config.apiKey}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          from: `${config.fromName} <${config.fromEmail}>`,
          to: msg.to,
          subject: msg.subject,
          text: msg.text,
          ...(msg.html ? { html: msg.html } : {})
        })
      }
    )

    const data = await response.json()
    return {
      success: response.ok,
      messageId: data.id,
      error: data.message
    }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Send email message
 */
export async function sendEmail(
  clientId: string,
  msg: EmailMessage
): Promise<EmailResult> {
  const config = await getEmailConfig(clientId)

  if (!config) {
    // Mock for development
    console.log(`[Email Mock] To: ${msg.to}, Subject: ${msg.subject}`)
    return { success: true, messageId: `mock_email_${Date.now()}` }
  }

  switch (config.provider) {
    case 'sendgrid':
      return sendViaSendGrid(config, msg)
    case 'ses':
      return sendViaSES(config, msg)
    case 'mailgun':
      return sendViaMailgun(config, msg)
    default:
      return { success: false, error: 'Unknown email provider' }
  }
}

/**
 * Send bulk emails
 */
export async function sendBulkEmails(
  clientId: string,
  recipients: string[],
  subject: string,
  text: string,
  html?: string
): Promise<{ sent: number; failed: number; results: EmailResult[] }> {
  const results: EmailResult[] = []
  let sent = 0
  let failed = 0

  // Process in batches of 50
  const batchSize = 50
  for (let i = 0; i < recipients.length; i += batchSize) {
    const batch = recipients.slice(i, i + batchSize)

    const batchResults = await Promise.all(
      batch.map(to => sendEmail(clientId, { to, subject, text, html }))
    )

    for (const result of batchResults) {
      results.push(result)
      if (result.success) sent++
      else failed++
    }

    if (i + batchSize < recipients.length) {
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }

  return { sent, failed, results }
}

/**
 * Render email template with variables
 */
export function renderEmailTemplate(
  template: string,
  variables: Record<string, string>
): string {
  let rendered = template
  
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g')
    rendered = rendered.replace(regex, value)
  }

  return rendered
}

/**
 * Create default email templates
 */
export const DEFAULT_EMAIL_TEMPLATES = {
  welcome: {
    subject: 'Welcome to {{churchName}}!',
    text: `Dear {{firstName}},

Welcome to {{churchName}}! We're so glad you've joined our family.

We would love to get to know you better. Someone from our team will reach out to you soon.

In the meantime, feel free to reach out if you have any questions.

Blessings,
{{churchName}} Team`
  },
  followUp: {
    subject: 'Thinking of You - {{churchName}}',
    text: `Dear {{firstName}},

We noticed we haven't seen you in a while and wanted to reach out.

We miss you and hope everything is okay. If there's anything we can do to support you, please don't hesitate to let us know.

We hope to see you again soon!

Blessings,
{{churchName}} Team`
  },
  milestone: {
    subject: 'Congratulations on Your Milestone!',
    text: `Dear {{firstName}},

Congratulations on reaching the milestone of {{milestoneName}}!

This is a significant step in your spiritual journey, and we're so proud of you.

We're here to support you as you continue to grow in your faith.

Blessings,
{{churchName}} Team`
  }
}
