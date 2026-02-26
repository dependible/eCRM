/**
 * QR Code Check-In API
 *
 * GET  /api/attendance/qr?convertId=...   — Generate a one-time QR payload for a convert
 * POST /api/attendance/qr                 — Process a QR scan and record attendance
 *
 * QR payload format (base64url-encoded JSON):
 *   { convertId, clientId, nonce, issuedAt }
 * Signed with HMAC-SHA256 using QR_SECRET env var.
 * Valid for 24 hours.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createHmac, timingSafeEqual } from 'crypto'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

const QR_SECRET  = process.env.QR_SECRET || 'dependify-qr-secret'
const QR_TTL_MS  = 24 * 60 * 60 * 1000 // 24 hours

function sign(payload: object): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig  = createHmac('sha256', QR_SECRET).update(data).digest('hex')
  return `${data}.${sig}`
}

function verify(token: string): { valid: boolean; payload?: any } {
  const [data, sig] = token.split('.')
  if (!data || !sig) return { valid: false }

  const expected = createHmac('sha256', QR_SECRET).update(data).digest('hex')
  try {
    const matches = timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'))
    if (!matches) return { valid: false }

    const payload = JSON.parse(Buffer.from(data, 'base64url').toString())
    if (Date.now() - payload.issuedAt > QR_TTL_MS) return { valid: false }
    return { valid: true, payload }
  } catch {
    return { valid: false }
  }
}

// ── GET — generate QR token for a convert ────────────────────────────────────
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const convertId = request.nextUrl.searchParams.get('convertId')
  if (!convertId) {
    return NextResponse.json({ error: 'convertId is required' }, { status: 400 })
  }

  // Verify the convert belongs to this client
  const convert = await prisma.convert.findFirst({
    where: { id: convertId, clientId: user.clientId },
    select: { id: true, firstName: true, lastName: true, photo: true },
  })
  if (!convert) {
    return NextResponse.json({ error: 'Convert not found' }, { status: 404 })
  }

  const nonce = Math.random().toString(36).slice(2)
  const token = sign({ convertId, clientId: user.clientId, nonce, issuedAt: Date.now() })

  return NextResponse.json({
    token,
    convert: {
      id:        convert.id,
      firstName: convert.firstName,
      lastName:  convert.lastName,
      photo:     convert.photo,
    },
    expiresAt: new Date(Date.now() + QR_TTL_MS).toISOString(),
  })
}

// ── POST — process QR scan ────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  let body: { token: string; serviceId?: string; markedBy?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { token, serviceId, markedBy } = body

  if (!token) {
    return NextResponse.json({ error: 'token is required' }, { status: 400 })
  }

  const { valid, payload } = verify(token)
  if (!valid) {
    return NextResponse.json({ error: 'Invalid or expired QR code' }, { status: 401 })
  }

  const { convertId, clientId } = payload

  // Check the convert exists and is active
  const convert = await prisma.convert.findFirst({
    where: { id: convertId, clientId },
    select: { id: true, firstName: true, lastName: true, photo: true, stage: true, healthScore: true },
  })
  if (!convert) {
    return NextResponse.json({ error: 'Convert not found' }, { status: 404 })
  }

  // Find or resolve service
  let resolvedServiceId = serviceId
  if (!resolvedServiceId) {
    // Try to find a service happening today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const service = await prisma.service.findFirst({
      where: {
        clientId,
        date: { gte: today, lt: tomorrow },
      },
      orderBy: { date: 'desc' },
    })
    resolvedServiceId = service?.id
  }

  // Check for duplicate attendance (prevent double scan)
  if (resolvedServiceId) {
    const existing = await prisma.attendance.findFirst({
      where: { convertId, serviceId: resolvedServiceId },
    })
    if (existing) {
      return NextResponse.json({
        success: true,
        duplicate: true,
        message: `${convert.firstName} is already checked in for this service`,
        convert: {
          id:        convert.id,
          firstName: convert.firstName,
          lastName:  convert.lastName,
          photo:     convert.photo,
          stage:     convert.stage,
          healthScore: convert.healthScore,
        },
      })
    }
  }

  // Record attendance
  const attendance = await prisma.attendance.create({
    data: {
      convertId,
      clientId,
      serviceId:      resolvedServiceId,
      present:        true,
      checkInMethod:  'qr',
      markedBy:       markedBy || null,
    },
  })

  // Log interaction
  await prisma.interaction.create({
    data: {
      convertId,
      clientId,
      type:      'attendance',
      channel:   'in_person',
      direction: 'inbound',
      content:   'Checked in via QR code',
      userId:    markedBy || null,
    },
  })

  return NextResponse.json({
    success: true,
    duplicate: false,
    message: `Welcome back, ${convert.firstName}!`,
    attendance,
    convert: {
      id:          convert.id,
      firstName:   convert.firstName,
      lastName:    convert.lastName,
      photo:       convert.photo,
      stage:       convert.stage,
      healthScore: convert.healthScore,
    },
  })
}
