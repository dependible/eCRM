/**
 * GET  /api/converts/:id/contact-preference
 *
 * Analyses a convert's interaction history to infer the best:
 *   - channel (sms / whatsapp / call / email / in_person)
 *   - time-of-day  (morning / afternoon / evening)
 *   - day-of-week  (Monday … Sunday)
 *
 * Scoring algorithm:
 *   For each interaction the convert sent (inbound direction), accumulate
 *   positive sentiment weight (+2), neutral (0), negative (-1).
 *   No-reply outbound interactions subtract from channel score.
 *   The channel / day / hour bucket with the highest score wins.
 *
 * PATCH /api/converts/:id/contact-preference
 *   Explicitly override preferences (saves to convert.metadata JSON field).
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

type TOD = 'morning' | 'afternoon' | 'evening' | 'night'
function timeOfDay(hour: number): TOD {
  if (hour >= 6  && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 21) return 'evening'
  return 'night'
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const convert = await prisma.convert.findFirst({
    where: { id: params.id, clientId: user.clientId },
    select: {
      id:           true,
      firstName:    true,
      metadata:     true,
      interactions: {
        orderBy: { createdAt: 'desc' },
        take:    200,
        select: {
          channel:   true,
          direction: true,
          sentiment: true,
          createdAt: true,
        },
      },
    },
  })

  if (!convert) {
    return NextResponse.json({ error: 'Convert not found' }, { status: 404 })
  }

  // Parse any manually-set overrides from metadata
  let overrides: Record<string, string> = {}
  try {
    const meta = typeof convert.metadata === 'string'
      ? JSON.parse(convert.metadata)
      : convert.metadata
    overrides = meta?.contactPreference ?? {}
  } catch {}

  // ── Scoring ──────────────────────────────────────────────────────────────────
  const channelScore: Record<string, number> = {}
  const todScore:     Record<string, number> = {}
  const dowScore:     Record<string, number> = {}

  for (const ix of convert.interactions) {
    const d    = new Date(ix.createdAt)
    const tod  = timeOfDay(d.getHours())
    const dow  = DAY_NAMES[d.getDay()]
    const sent = ix.sentiment ?? 0
    const wt   = ix.direction === 'inbound'
      ? (sent >= 0.2 ? 2 : sent <= -0.2 ? -1 : 0.5)  // inbound: high weight
      : (ix.direction === 'outbound' ? 0.2 : 0)        // outbound: low weight

    channelScore[ix.channel] = (channelScore[ix.channel] ?? 0) + wt
    todScore[tod]             = (todScore[tod]            ?? 0) + wt
    dowScore[dow]             = (dowScore[dow]            ?? 0) + wt
  }

  const best = (scores: Record<string, number>) =>
    Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null

  const inferredChannel = best(channelScore)
  const inferredTOD     = best(todScore)
  const inferredDOW     = best(dowScore)

  const totalInteractions = convert.interactions.length
  const inboundCount      = convert.interactions.filter((i) => i.direction === 'inbound').length
  const responseRate      = totalInteractions > 0
    ? Math.round((inboundCount / totalInteractions) * 100)
    : null

  return NextResponse.json({
    convertId:           convert.id,
    inferredPreference: {
      channel:    inferredChannel,
      timeOfDay:  inferredTOD,
      dayOfWeek:  inferredDOW,
    },
    overrides,
    effective: {
      channel:   overrides.channel   ?? inferredChannel,
      timeOfDay: overrides.timeOfDay ?? inferredTOD,
      dayOfWeek: overrides.dayOfWeek ?? inferredDOW,
    },
    stats: {
      totalInteractions,
      inboundCount,
      responseRate,
      channelBreakdown: channelScore,
    },
    dataQuality: totalInteractions >= 10 ? 'high' : totalInteractions >= 5 ? 'medium' : 'low',
  })
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const convert = await prisma.convert.findFirst({
    where:  { id: params.id, clientId: user.clientId },
    select: { id: true, metadata: true },
  })
  if (!convert) return NextResponse.json({ error: 'Convert not found' }, { status: 404 })

  let body: { channel?: string; timeOfDay?: string; dayOfWeek?: string }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  let meta: Record<string, any> = {}
  try {
    meta = typeof convert.metadata === 'string'
      ? JSON.parse(convert.metadata)
      : (convert.metadata as any) ?? {}
  } catch {}

  meta.contactPreference = {
    ...(meta.contactPreference ?? {}),
    ...(body.channel   ? { channel:   body.channel }   : {}),
    ...(body.timeOfDay ? { timeOfDay: body.timeOfDay } : {}),
    ...(body.dayOfWeek ? { dayOfWeek: body.dayOfWeek } : {}),
  }

  await prisma.convert.update({
    where: { id: params.id },
    data:  { metadata: JSON.stringify(meta) },
  })

  return NextResponse.json({ success: true, contactPreference: meta.contactPreference })
}
