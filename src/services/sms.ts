/**
 * SMS Service
 * Provider abstraction for SMS integrations (Africa's Talking, Twilio, Termii)
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface SMSConfig {
  provider: 'africas_talking' | 'twilio' | 'termii'
  apiKey: string
  apiSecret?: string
  senderId?: string
  baseUrl?: string
}

export interface SMSMessage {
  to: string
  message: string
  from?: string
}

export interface SMSResult {
  success: boolean
  messageId?: string
  error?: string
  cost?: number
}

/**
 * Get SMS configuration for a client
 */
export async function getSMSConfig(clientId: string): Promise<SMSConfig | null> {
  const client = await prisma.client.findUnique({
    where: { id: clientId }
  })

  if (!client?.config) return null

  try {
    const config = JSON.parse(client.config)
    return config.sms || null
  } catch {
    return null
  }
}

/**
 * Send SMS via Africa's Talking
 */
async function sendViaAfricasTalking(config: SMSConfig, msg: SMSMessage): Promise<SMSResult> {
  const username = config.apiKey
  const apiKey = config.apiSecret
  const senderId = msg.from || config.senderId || 'Dependify'

  try {
    const response = await fetch('https://api.africastalking.com/version1/messaging', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'apiKey': apiKey || ''
      },
      body: new URLSearchParams({
        username: username,
        to: msg.to.replace(/\D/g, ''), // Remove non-digits
        message: msg.message,
        from: senderId
      })
    })

    const data = await response.json()

    if (data.SMSMessageData?.Recipients?.length > 0) {
      const recipient = data.SMSMessageData.Recipients[0]
      return {
        success: recipient.status === 'Success',
        messageId: recipient.messageId,
        cost: recipient.cost
      }
    }

    return { success: false, error: data.errorMessage || 'Unknown error' }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Send SMS via Twilio
 */
async function sendViaTwilio(config: SMSConfig, msg: SMSMessage): Promise<SMSResult> {
  const accountSid = config.apiKey
  const authToken = config.apiSecret
  const from = msg.from || config.senderId

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          To: msg.to,
          From: from || '',
          Body: msg.message
        })
      }
    )

    const data = await response.json()

    return {
      success: data.status === 'queued' || data.status === 'sent',
      messageId: data.sid,
      error: data.message
    }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Send SMS via Termii (popular in Nigeria)
 */
async function sendViaTermii(config: SMSConfig, msg: SMSMessage): Promise<SMSResult> {
  try {
    const response = await fetch('https://api.ng.termii.com/api/sms/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        api_key: config.apiKey,
        to: msg.to.replace(/\D/g, ''),
        from: msg.from || config.senderId || 'Dependify',
        sms: msg.message,
        type: 'plain',
        channel: 'generic'
      })
    })

    const data = await response.json()

    return {
      success: data.code === 'ok',
      messageId: data.message_id,
      error: data.message
    }
  } catch (error) {
    return { success: false, error: String(error) }
  }
}

/**
 * Send SMS message
 */
export async function sendSMS(
  clientId: string,
  msg: SMSMessage
): Promise<SMSResult> {
  const config = await getSMSConfig(clientId)

  if (!config) {
    // Log for development, return mock success
    console.log(`[SMS Mock] To: ${msg.to}, Message: ${msg.message.substring(0, 50)}...`)
    return { success: true, messageId: `mock_${Date.now()}` }
  }

  switch (config.provider) {
    case 'africas_talking':
      return sendViaAfricasTalking(config, msg)
    case 'twilio':
      return sendViaTwilio(config, msg)
    case 'termii':
      return sendViaTermii(config, msg)
    default:
      return { success: false, error: 'Unknown SMS provider' }
  }
}

/**
 * Send bulk SMS
 */
export async function sendBulkSMS(
  clientId: string,
  recipients: string[],
  message: string,
  from?: string
): Promise<{ sent: number; failed: number; results: SMSResult[] }> {
  const results: SMSResult[] = []
  let sent = 0
  let failed = 0

  // Process in batches of 10 to respect rate limits
  const batchSize = 10
  for (let i = 0; i < recipients.length; i += batchSize) {
    const batch = recipients.slice(i, i + batchSize)
    
    const batchResults = await Promise.all(
      batch.map(to => sendSMS(clientId, { to, message, from }))
    )

    for (const result of batchResults) {
      results.push(result)
      if (result.success) sent++
      else failed++
    }

    // Small delay between batches
    if (i + batchSize < recipients.length) {
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }

  return { sent, failed, results }
}

/**
 * Estimate SMS cost
 */
export function estimateSMSCost(message: string, recipientCount: number): number {
  // Standard SMS is 160 characters
  // Multi-part messages cost more
  const segments = Math.ceil(message.length / 153) // 153 chars per segment for multi-part
  const costPerSegment = 0.02 // Approximate cost in USD
  return segments * costPerSegment * recipientCount
}

/**
 * Validate phone number format
 */
export function validatePhoneNumber(phone: string): boolean {
  // Basic validation - can be enhanced for specific country formats
  const cleaned = phone.replace(/\D/g, '')
  return cleaned.length >= 10 && cleaned.length <= 15
}

/**
 * Format phone number for sending
 */
export function formatPhoneNumber(phone: string, countryCode = '234'): string {
  const cleaned = phone.replace(/\D/g, '')
  
  // If starts with 0, replace with country code
  if (cleaned.startsWith('0')) {
    return countryCode + cleaned.substring(1)
  }
  
  // If already has country code
  if (cleaned.startsWith(countryCode)) {
    return cleaned
  }
  
  // Add country code
  return countryCode + cleaned
}
