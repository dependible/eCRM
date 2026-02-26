/**
 * Inbound SMS Webhook — Twilio
 *
 * Twilio POSTs application/x-www-form-urlencoded to this endpoint whenever a
 * message is received on any of the project's Twilio numbers.
 *
 * We:
 *  1. Parse the Twilio payload (From, Body, etc.)
 *  2. Look up the convert by phone number (normalised to E.164)
 *  3. Create an inbound Interaction record
 *  4. Notify the assigned worker
 *
 * Twilio signature validation is performed when TWILIO_AUTH_TOKEN is set,
 * protecting the endpoint from spoofed requests.
 */

import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'
import { createNotification } from '@/services/notificationService'
import crypto from 'crypto'

// ─── Twilio Signature Validation ──────────────────────────────────────────────

function validateTwilioSignature(
  authToken: string,
  url: string,
  params: Record<string, string>,
  signature: string
): boolean {
  // Sort keys, build validation string
  const sortedKeys = Object.keys(params).sort()
  const base = url + sortedKeys.map(k => k + params[k]).join('')
  const expected = crypto
    .createHmac('sha1', authToken)
    .update(Buffer.from(base))
    .digest('base64')
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
}

// ─── Phone normalisation ───────────────────────────────────────────────────────
// Strips formatting and ensures a leading '+' for E.164 comparisons.
function normalisePhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, '')
  return digits.startsWith('+') ? digits : `+${digits}`
}

// ─── Route handler ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Parse form-encoded Twilio payload
    const text = await request.text()
    const params: Record<string, string> = {}
    for (const pair of text.split('&')) {
      const [k, v] = pair.split('=').map(decodeURIComponent)
      if (k) params[k] = v ?? ''
    }

    const from    = params['From']    ?? ''
    const body    = params['Body']    ?? ''
    const to      = params['To']      ?? ''  // Twilio number that received the message
    const msgSid  = params['MessageSid'] ?? ''

    if (!from || !body) {
      return NextResponse.json({ error: 'Missing From or Body' }, { status: 400 })
    }

    // ── Optional: Twilio signature validation ─────────────────────────────────
    const authToken = process.env.TWILIO_AUTH_TOKEN
    if (authToken) {
      const signature = request.headers.get('x-twilio-signature') ?? ''
      const url       = `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/api/webhooks/sms/inbound`
      if (signature && !validateTwilioSignature(authToken, url, params, signature)) {
        console.warn('[SMS Inbound] Invalid Twilio signature — request rejected')
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
      }
    }

    const normalisedFrom = normalisePhone(from)

    // ── Find convert by phone ─────────────────────────────────────────────────
    const convert = await prisma.convert.findFirst({
      where: {
        OR: [
          { phone:    normalisedFrom },
          { whatsapp: normalisedFrom },
          // Also try without leading + for looser matching
          { phone:    normalisedFrom.replace(/^\+/, '') },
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
      // Unknown sender — log and return 200 so Twilio doesn't retry
      console.warn(`[SMS Inbound] No convert found for phone ${normalisedFrom}`)
      return new NextResponse('<?xml version="1.0"?><Response/>', {
        headers: { 'Content-Type': 'text/xml' },
      })
    }

    // ── Create inbound Interaction ────────────────────────────────────────────
    await prisma.interaction.create({
      data: {
        clientId:  convert.clientId,
        convertId: convert.id,
        userId:    convert.assignedWorkerId ?? null,
        channel:   'sms',
        direction: 'inbound',
        content:   body,
        metadata:  JSON.stringify({ twilioMessageSid: msgSid, from, to }),
      },
    })

    // ── Notify assigned worker ────────────────────────────────────────────────
    if (convert.assignedWorkerId) {
      await createNotification({
        userId:  convert.assignedWorkerId,
        type:    'message',
        title:   `New SMS from ${convert.firstName} ${convert.lastName}`,
        message: body.length > 160 ? body.slice(0, 157) + '…' : body,
        data:    { convertId: convert.id, channel: 'sms' },
      })
    }

    // Twilio expects a TwiML response — empty response means "do nothing"
    return new NextResponse('<?xml version="1.0"?><Response/>', {
      headers: { 'Content-Type': 'text/xml' },
    })
  } catch (error) {
    console.error('[SMS Inbound] Error:', error)
    // Always return 200 to Twilio to prevent infinite retries
    return new NextResponse('<?xml version="1.0"?><Response/>', {
      headers: { 'Content-Type': 'text/xml' },
    })
  }
}
