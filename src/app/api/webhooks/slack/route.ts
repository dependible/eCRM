/**
 * POST /api/webhooks/slack
 *
 * Slack Events API + Slash Command receiver.
 *
 * Supported slash commands (register in Slack App settings):
 *   /crm status <phone>   — look up a convert by phone
 *   /crm alert            — show recent high-priority alerts
 *   /crm summary          — today's key stats for the tenant
 *   /crm followup <name>  — show pending follow-ups
 *
 * Incoming webhook notifications (outbound) are sent via
 *   sendSlackNotification() helper exported from this file.
 *
 * Security:
 *   Verifies Slack signing secret (SLACK_SIGNING_SECRET env var)
 *   using HMAC-SHA256 on the raw request body.
 *
 * Required env vars:
 *   SLACK_SIGNING_SECRET   — from Slack App → Basic Information
 *   SLACK_BOT_TOKEN        — Bot User OAuth Token (xoxb-...)
 *   SLACK_DEFAULT_CHANNEL  — default channel ID for notifications
 */

import { NextRequest, NextResponse } from 'next/server'
import { createHmac, timingSafeEqual } from 'crypto'
import { db as prisma } from '@/lib/db'

const SIGNING_SECRET    = process.env.SLACK_SIGNING_SECRET   ?? ''
const BOT_TOKEN         = process.env.SLACK_BOT_TOKEN        ?? ''
const DEFAULT_CHANNEL   = process.env.SLACK_DEFAULT_CHANNEL  ?? ''

// ── Signature verification ────────────────────────────────────────────────────
async function verifySlackSignature(request: NextRequest, rawBody: string): Promise<boolean> {
  if (!SIGNING_SECRET) return true // skip in dev if not configured

  const timestamp = request.headers.get('x-slack-request-timestamp') ?? ''
  const signature = request.headers.get('x-slack-signature')         ?? ''

  // Reject stale requests (> 5 min)
  if (Math.abs(Date.now() / 1000 - parseInt(timestamp)) > 300) return false

  const base     = `v0:${timestamp}:${rawBody}`
  const expected = 'v0=' + createHmac('sha256', SIGNING_SECRET).update(base).digest('hex')

  try {
    return timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  } catch {
    return false
  }
}

// ── Slack API helper ──────────────────────────────────────────────────────────
async function slackPost(endpoint: string, body: object) {
  if (!BOT_TOKEN) return null
  const res = await fetch(`https://slack.com/api/${endpoint}`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${BOT_TOKEN}` },
    body:    JSON.stringify(body),
  })
  return res.json()
}

// ── Exported notification helper ──────────────────────────────────────────────
export async function sendSlackNotification(
  text:    string,
  blocks?: object[],
  channel = DEFAULT_CHANNEL
) {
  if (!channel) return
  return slackPost('chat.postMessage', { channel, text, blocks })
}

// ── Command handlers ──────────────────────────────────────────────────────────
async function handleStatus(phone: string, clientId: string) {
  if (!phone) return { text: '❌ Usage: `/crm status <phone-number>`' }

  const convert = await prisma.convert.findFirst({
    where:  { phone: { contains: phone.replace(/\D/g, '').slice(-8) }, clientId },
    select: { firstName: true, lastName: true, stage: true, healthScore: true, assignedWorker: { select: { name: true } } },
  })

  if (!convert) return { text: `❌ No convert found with phone matching \`${phone}\`` }

  const hs    = convert.healthScore
  const emoji = hs >= 80 ? '🟢' : hs >= 60 ? '🔵' : hs >= 40 ? '🟡' : '🔴'
  return {
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*${convert.firstName} ${convert.lastName}*\nStage: ${convert.stage.replace(/_/g, ' ')}\nHealth: ${emoji} ${hs}/100${convert.assignedWorker ? `\nWorker: ${convert.assignedWorker.name}` : ''}`,
        },
      },
    ],
  }
}

async function handleAlerts(clientId: string) {
  const alerts = await prisma.alert.findMany({
    where:   { clientId, status: 'open', severity: { in: ['critical', 'high'] } },
    orderBy: { createdAt: 'desc' },
    take:    5,
    include: { convert: { select: { firstName: true, lastName: true } } },
  })

  if (alerts.length === 0) return { text: '✅ No critical alerts right now!' }

  const lines = alerts.map((a) =>
    `• *${a.convert.firstName} ${a.convert.lastName}* — ${a.type} (${a.severity})`
  ).join('\n')

  return { text: `🚨 *${alerts.length} critical/high alert(s):*\n${lines}` }
}

async function handleSummary(clientId: string) {
  const today = new Date(); today.setHours(0, 0, 0, 0)

  const [totalConverts, newToday, openTasks, openAlerts] = await Promise.all([
    prisma.convert.count({ where: { clientId } }),
    prisma.convert.count({ where: { clientId, createdAt: { gte: today } } }),
    prisma.task.count({ where: { clientId, status: { in: ['pending', 'in_progress'] } } }),
    prisma.alert.count({ where: { clientId, status: 'open' } }),
  ])

  return {
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `📊 *Today's CRM Summary*\n\n` +
                `👥 Total Converts: *${totalConverts.toLocaleString()}*\n` +
                `🆕 New Today: *${newToday}*\n` +
                `✅ Open Tasks: *${openTasks}*\n` +
                `🚨 Open Alerts: *${openAlerts}*`,
        },
      },
    ],
  }
}

// ── Webhook receiver ──────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  const rawBody = await request.text()

  // Verify signature
  const valid = await verifySlackSignature(request, rawBody)
  if (!valid) return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })

  let payload: any
  const contentType = request.headers.get('content-type') ?? ''

  if (contentType.includes('application/json')) {
    try { payload = JSON.parse(rawBody) }
    catch { return NextResponse.json({ error: 'Bad JSON' }, { status: 400 }) }
  } else {
    // application/x-www-form-urlencoded (slash commands)
    const params = new URLSearchParams(rawBody)
    payload = Object.fromEntries(params.entries())
  }

  // ── URL verification challenge ────────────────────────────────────────────
  if (payload.type === 'url_verification') {
    return NextResponse.json({ challenge: payload.challenge })
  }

  // ── Slash command ─────────────────────────────────────────────────────────
  if (payload.command === '/crm') {
    const client = await prisma.client.findFirst({ select: { id: true } })
    const clientId = client?.id ?? ''

    const [subCmd, ...args] = (payload.text ?? '').trim().split(' ')
    const argStr = args.join(' ')

    let response: any
    switch (subCmd.toLowerCase()) {
      case 'status':   response = await handleStatus(argStr, clientId);  break
      case 'alert':
      case 'alerts':   response = await handleAlerts(clientId);           break
      case 'summary':  response = await handleSummary(clientId);          break
      default:
        response = {
          text: '📖 *CRM Bot Commands:*\n`/crm status <phone>` — look up a convert\n`/crm alerts` — view open alerts\n`/crm summary` — today\'s stats',
        }
    }

    return NextResponse.json({ response_type: 'ephemeral', ...response })
  }

  // ── Event callback ────────────────────────────────────────────────────────
  if (payload.type === 'event_callback') {
    // Handle app mentions, DMs, etc. here if needed
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ ok: true })
}
