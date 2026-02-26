/**
 * Inbound WhatsApp Webhook — WhatsApp Business API (Meta Cloud API)
 *
 * Meta sends two types of requests to this endpoint:
 *   GET  — webhook verification challenge during setup
 *   POST — incoming message / status update notifications
 *
 * We:
 *  1. Handle the GET verification handshake
 *  2. Parse the POST payload for inbound text messages
 *  3. Look up the convert by phone number
 *  4. Create an inbound Interaction record
 *  5. Notify the assigned worker
 */

import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'
import { createNotification } from '@/services/notificationService'
import crypto from 'crypto'

// ─── Meta Signature Validation ────────────────────────────────────────────────

function validateMetaSignature(
  appSecret: string,
  rawBody: string,
  signature: string // x-hub-signature-256 header value: "sha256=<hex>"
): boolean {
  const expected = crypto
    .createHmac('sha256', appSecret)
    .update(rawBody)
    .digest('hex')
  const provided = signature.replace(/^sha256=/, '')
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(provided, 'hex'))
  } catch {
    return false
  }
}

// ─── Phone normalisation ───────────────────────────────────────────────────────
function normalisePhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, '')
  return digits.startsWith('+') ? digits : `+${digits}`
}

// ─── GET — webhook verification ───────────────────────────────────────────────

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)

  const mode      = searchParams.get('hub.mode')
  const token     = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN

  if (mode === 'subscribe' && token === expectedToken) {
    return new NextResponse(challenge ?? '', { status: 200 })
  }

  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}

// ─── POST — inbound message ────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse> {
  const rawBody = await request.text()

  // ── Signature validation ───────────────────────────────────────────────────
  const appSecret = process.env.WHATSAPP_APP_SECRET
  if (appSecret) {
    const signature = request.headers.get('x-hub-signature-256') ?? ''
    if (!signature || !validateMetaSignature(appSecret, rawBody, signature)) {
      console.warn('[WhatsApp Inbound] Invalid Meta signature — request rejected')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }
  }

  try {
    const payload = JSON.parse(rawBody) as Record<string, unknown>

    // Navigate the Meta payload structure:
    // payload.entry[].changes[].value.messages[]
    const entries = (payload.entry ?? []) as Array<Record<string, unknown>>

    for (const entry of entries) {
      const changes = (entry.changes ?? []) as Array<Record<string, unknown>>

      for (const change of changes) {
        const value = (change.value ?? {}) as Record<string, unknown>
        const messages = (value.messages ?? []) as Array<Record<string, unknown>>

        for (const msg of messages) {
          const msgType = msg.type as string
          if (msgType !== 'text') continue   // Skip reactions, media, etc.

          const from      = normalisePhone((msg.from ?? '') as string)
          const textBody  = ((msg.text as Record<string, string> | undefined)?.body ?? '')
          const waId      = (msg.id ?? '') as string
          const timestamp = (msg.timestamp as string | undefined)

          if (!from || !textBody) continue

          // ── Find convert by phone ──────────────────────────────────────────
          const convert = await prisma.convert.findFirst({
            where: {
              OR: [
                { whatsapp: from },
                { phone:    from },
                { whatsapp: from.replace(/^\+/, '') },
                { phone:    from.replace(/^\+/, '') },
              ],
            },
            select: {
              id:               true,
              clientId:         true,
              firstName:        true,
              lastName:         true,
              assignedWorkerId: true,
            },
          })

          if (!convert) {
            console.warn(`[WhatsApp Inbound] No convert found for ${from}`)
            continue
          }

          // ── Create inbound Interaction ─────────────────────────────────────
          await prisma.interaction.create({
            data: {
              clientId:  convert.clientId,
              convertId: convert.id,
              userId:    convert.assignedWorkerId ?? null,
              channel:   'whatsapp',
              direction: 'inbound',
              content:   textBody,
              metadata:  JSON.stringify({
                whatsappMessageId: waId,
                from,
                timestamp,
              }),
            },
          })

          // ── Notify assigned worker ─────────────────────────────────────────
          if (convert.assignedWorkerId) {
            await createNotification({
              userId:  convert.assignedWorkerId,
              type:    'message',
              title:   `New WhatsApp from ${convert.firstName} ${convert.lastName}`,
              message: textBody.length > 200 ? textBody.slice(0, 197) + '…' : textBody,
              data:    { convertId: convert.id, channel: 'whatsapp' },
            })
          }
        }
      }
    }

    return NextResponse.json({ status: 'ok' })
  } catch (error) {
    console.error('[WhatsApp Inbound] Error processing payload:', error)
    // Return 200 to prevent Meta from retrying with the same bad payload
    return NextResponse.json({ status: 'error_logged' })
  }
}
