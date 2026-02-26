/**
 * WhatsApp Service
 * Integration with WhatsApp Business API
 */

import { db as prisma } from '@/lib/db'

export interface WhatsAppConfig {
  accessToken: string
  phoneNumberId: string
  businessAccountId: string
  webhookVerifyToken?: string
}

export interface WhatsAppMessage {
  to: string
  type: 'text' | 'template' | 'image' | 'document'
  text?: string
  templateName?: string
  templateParams?: string[]
  mediaUrl?: string
}

export interface WhatsAppResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Get WhatsApp configuration for a client
 */
export async function getWhatsAppConfig(clientId: string): Promise<WhatsAppConfig | null> {
  const client = await prisma.client.findUnique({
    where: { id: clientId }
  })

  if (!client?.config) return null

  try {
    const config = JSON.parse(client.config)
    return config.whatsapp || null
  } catch {
    return null
  }
}

/**
 * Send WhatsApp text message
 */
async function sendTextMessage(
  config: WhatsAppConfig,
  to: string,
  text: string
): Promise<WhatsAppResult> {
  try {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${config.phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: to.replace(/\D/g, ''),
          type: 'text',
          text: { preview_url: false, body: text }
        })
      }
    )

    const data = await response.json()

    if (data.messages?.length > 0) {
      return {
        success: true,
        messageId: data.messages[0].id
      }
    }

    return { success: false, error: data.error?.message || 'Unknown error' }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Send WhatsApp template message
 */
async function sendTemplateMessage(
  config: WhatsAppConfig,
  to: string,
  templateName: string,
  params: string[] = [],
  languageCode = 'en'
): Promise<WhatsAppResult> {
  try {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${config.phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: to.replace(/\D/g, ''),
          type: 'template',
          template: {
            name: templateName,
            language: { code: languageCode },
            components: params.length > 0 ? [{
              type: 'body',
              parameters: params.map(p => ({ type: 'text', text: p }))
            }] : []
          }
        })
      }
    )

    const data = await response.json()

    if (data.messages?.length > 0) {
      return {
        success: true,
        messageId: data.messages[0].id
      }
    }

    return { success: false, error: data.error?.message || 'Unknown error' }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Send WhatsApp message
 */
export async function sendWhatsApp(
  clientId: string,
  msg: WhatsAppMessage
): Promise<WhatsAppResult> {
  const config = await getWhatsAppConfig(clientId)

  if (!config) {
    // Mock for development
    console.log(`[WhatsApp Mock] To: ${msg.to}, Type: ${msg.type}`)
    return { success: true, messageId: `mock_wa_${Date.now()}` }
  }

  switch (msg.type) {
    case 'text':
      return sendTextMessage(config, msg.to, msg.text || '')
    case 'template':
      return sendTemplateMessage(
        config,
        msg.to,
        msg.templateName || '',
        msg.templateParams
      )
    default:
      return { success: false, error: 'Unsupported message type' }
  }
}

/**
 * Send bulk WhatsApp messages
 */
export async function sendBulkWhatsApp(
  clientId: string,
  recipients: string[],
  message: string
): Promise<{ sent: number; failed: number; results: WhatsAppResult[] }> {
  const results: WhatsAppResult[] = []
  let sent = 0
  let failed = 0

  for (const to of recipients) {
    const result = await sendWhatsApp(clientId, { to, type: 'text', text: message })
    results.push(result)
    if (result.success) sent++
    else failed++

    // Rate limiting - WhatsApp has strict limits
    await new Promise(resolve => setTimeout(resolve, 200))
  }

  return { sent, failed, results }
}

/**
 * Process incoming WhatsApp webhook
 */
export async function processIncomingMessage(
  clientId: string,
  webhookData: {
    from: string
    messageId: string
    timestamp: string
    type: string
    text?: { body: string }
  }
): Promise<void> {
  // Find or create interaction
  const phone = webhookData.from.replace(/\D/g, '')

  // Find convert by phone
  const convert = await prisma.convert.findFirst({
    where: { phone: { contains: phone.slice(-10) } }
  })

  if (convert) {
    await prisma.interaction.create({
      data: {
        clientId,
        convertId: convert.id,
        userId: 'system', // System user for incoming messages
        channel: 'whatsapp',
        direction: 'inbound',
        content: webhookData.text?.body || '',
        metadata: JSON.stringify({
          messageId: webhookData.messageId,
          timestamp: webhookData.timestamp,
          type: webhookData.type
        })
      }
    })
  }
}

/**
 * Check if number has WhatsApp
 */
export async function checkWhatsAppNumber(
  clientId: string,
  phone: string
): Promise<boolean> {
  const config = await getWhatsAppConfig(clientId)
  if (!config) return false

  try {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${config.phoneNumberId}/contacts`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          blocking: 'wait',
          contacts: [phone.replace(/\D/g, '')]
        })
      }
    )

    const data = await response.json()
    return data.contacts?.length > 0 && data.contacts[0].status === 'valid'
  } catch {
    return false
  }
}
