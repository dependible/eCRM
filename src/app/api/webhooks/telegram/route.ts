/**
 * POST /api/webhooks/telegram
 *
 * Telegram Bot webhook receiver.
 * Set your bot webhook URL to: https://your-domain/api/webhooks/telegram
 *
 * Supported commands:
 *   /start              — link a convert to this chat via OTP
 *   /link <token>       — link account using a portal token
 *   /status             — get own health score & stage
 *   /prayer <text>      — submit an anonymous prayer request
 *   /testimony <text>   — submit a testimony
 *   /help               — list commands
 *
 * Staff commands (requires STAFF role in lookup table):
 *   /followup <phone>   — look up a convert by phone
 *   /checkin <eventId>  — check self into an event
 *
 * Security: Validates X-Telegram-Bot-Api-Secret-Token header.
 * Set TELEGRAM_WEBHOOK_SECRET and TELEGRAM_BOT_TOKEN in .env
 */

import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

const BOT_TOKEN      = process.env.TELEGRAM_BOT_TOKEN      ?? ''
const WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET ?? ''

// ── Telegram API helper ───────────────────────────────────────────────────────
async function sendMessage(chatId: number | string, text: string, parseMode = 'Markdown') {
  if (!BOT_TOKEN) return
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ chat_id: chatId, text, parse_mode: parseMode }),
  }).catch(() => {})
}

// ── Convert lookup by Telegram chatId (stored in metadata) ───────────────────
async function findConvertByChatId(chatId: string) {
  // We store telegramChatId inside convert.metadata JSON
  const converts = await prisma.convert.findMany({
    where: { metadata: { contains: chatId } },
    take:  1,
  })
  return converts[0] ?? null
}

// ── Command handlers ──────────────────────────────────────────────────────────
async function handleStart(chatId: number, _args: string) {
  await sendMessage(chatId,
    `👋 *Welcome to Church CRM Bot!*\n\nTo link your account, use:\n\`/link <your-portal-token>\`\n\nOr ask your follow-up worker for a portal link.\n\nType /help for all commands.`
  )
}

async function handleLink(chatId: number, args: string) {
  const token = args.trim()
  if (!token) {
    await sendMessage(chatId, '❌ Usage: `/link <your-portal-token>`')
    return
  }

  // Validate token via portal API (reuse same HMAC logic)
  const res  = await fetch(`${process.env.NEXTAUTH_URL ?? 'http://localhost:3000'}/api/portal?token=${token}`)
  if (!res.ok) {
    await sendMessage(chatId, '❌ Invalid or expired token. Please request a new portal link.')
    return
  }

  const data    = await res.json()
  const convert = data.convert
  if (!convert) {
    await sendMessage(chatId, '❌ Could not find your profile.')
    return
  }

  // Store chatId in convert metadata
  let meta: any = {}
  try {
    const raw = await prisma.convert.findFirst({
      where: { id: convert.id }, select: { metadata: true },
    })
    meta = typeof raw?.metadata === 'string' ? JSON.parse(raw.metadata) : (raw?.metadata ?? {})
  } catch {}

  meta.telegramChatId = String(chatId)
  await prisma.convert.update({
    where: { id: convert.id },
    data:  { metadata: JSON.stringify(meta) },
  })

  await sendMessage(chatId,
    `✅ *Linked successfully!*\n\nWelcome, ${convert.firstName}!\n\nYour stage: *${convert.stage?.replace(/_/g, ' ')}*\nHealth score: *${convert.healthScore}*\n\nType /help for available commands.`
  )
}

async function handleStatus(chatId: number) {
  const convert = await findConvertByChatId(String(chatId))
  if (!convert) {
    await sendMessage(chatId, '⚠️ Your account is not linked yet. Use `/link <token>` to connect.')
    return
  }

  const stageStr = (convert.stage as string).replace(/_/g, ' ')
  const hs       = convert.healthScore

  let hLabel = hs >= 80 ? '🟢 Excellent' : hs >= 60 ? '🔵 Good' : hs >= 40 ? '🟡 Fair' : '🔴 Needs Attention'

  await sendMessage(chatId,
    `📊 *Your Spiritual Journey*\n\n` +
    `Stage: *${stageStr}*\n` +
    `Health: ${hLabel} (${hs}/100)\n\n` +
    `Keep pressing forward! 🙏`
  )
}

async function handlePrayer(chatId: number, args: string, clientId: string) {
  const text = args.trim()
  if (text.length < 5) {
    await sendMessage(chatId, '❌ Please add your prayer request text. E.g.:\n`/prayer Please pray for my health`')
    return
  }

  const convert = await findConvertByChatId(String(chatId))

  await prisma.prayerRequest.create({
    data: {
      clientId,
      convertId:   convert?.id ?? null,
      title:       text.slice(0, 60) + (text.length > 60 ? '…' : ''),
      body:        text,
      isAnonymous: !convert,
      category:    'general',
      isApproved:  false,
    },
  })

  await sendMessage(chatId, '🙏 *Prayer request submitted!*\nOur team will pray with you.')
}

async function handleTestimony(chatId: number, args: string, clientId: string) {
  const text = args.trim()
  if (text.length < 10) {
    await sendMessage(chatId, '❌ Please share a bit more. E.g.:\n`/testimony God healed my back after we prayed!`')
    return
  }

  const convert = await findConvertByChatId(String(chatId))

  await prisma.testimony.create({
    data: {
      clientId,
      convertId:   convert?.id ?? null,
      title:       text.slice(0, 60) + (text.length > 60 ? '…' : ''),
      body:        text,
      isAnonymous: !convert,
      category:    'other',
      isApproved:  false,
    },
  })

  await sendMessage(chatId, '✨ *Testimony submitted!*\nThank you for sharing what God has done. It will encourage others!')
}

async function handleHelp(chatId: number) {
  await sendMessage(chatId,
    `📖 *Available Commands*\n\n` +
    `/status — View your stage & health score\n` +
    `/prayer <text> — Submit a prayer request\n` +
    `/testimony <text> — Share a testimony\n` +
    `/link <token> — Link your CRM account\n` +
    `/help — Show this message\n`
  )
}

// ── Webhook entry point ───────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  // Verify webhook secret
  const secret = request.headers.get('x-telegram-bot-api-secret-token')
  if (WEBHOOK_SECRET && secret !== WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let update: any
  try { update = await request.json() }
  catch { return NextResponse.json({ ok: true }) }

  const message = update?.message ?? update?.edited_message
  if (!message?.text) return NextResponse.json({ ok: true })

  const chatId = message.chat.id as number
  const text   = (message.text as string).trim()

  // Determine clientId from bot token mapping (single-tenant: use first client)
  const client = await prisma.client.findFirst({ select: { id: true } })
  const clientId = client?.id ?? ''

  const [cmd, ...argParts] = text.split(' ')
  const args = argParts.join(' ')

  try {
    switch (cmd.toLowerCase()) {
      case '/start':     await handleStart(chatId, args);                    break
      case '/link':      await handleLink(chatId, args);                     break
      case '/status':    await handleStatus(chatId);                         break
      case '/prayer':    await handlePrayer(chatId, args, clientId);         break
      case '/testimony': await handleTestimony(chatId, args, clientId);      break
      case '/help':      await handleHelp(chatId);                           break
      default:
        await sendMessage(chatId, `Unknown command. Type /help for available commands.`)
    }
  } catch (err) {
    console.error('[Telegram webhook]', err)
    await sendMessage(chatId, '⚠️ Something went wrong. Please try again later.')
  }

  return NextResponse.json({ ok: true })
}

// ── Setup helper — GET /api/webhooks/telegram?setup=1 ─────────────────────────
export async function GET(request: NextRequest) {
  if (request.nextUrl.searchParams.get('setup') !== '1') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const domain = request.nextUrl.origin
  const url    = `${domain}/api/webhooks/telegram`

  if (!BOT_TOKEN) {
    return NextResponse.json({ error: 'TELEGRAM_BOT_TOKEN not set' }, { status: 500 })
  }

  const res = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/setWebhook`,
    {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        url,
        secret_token: WEBHOOK_SECRET || undefined,
        allowed_updates: ['message'],
      }),
    }
  )
  const data = await res.json()
  return NextResponse.json({ setup: data, webhookUrl: url })
}
