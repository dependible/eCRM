/**
 * /api/portal
 *
 * POST — Generate a time-limited portal access token for a convert.
 *         Returns a URL the worker can share (SMS/WhatsApp) with the convert.
 *
 * GET  — Validate a portal token and return safe convert data.
 *         Used by the portal page to hydrate without exposing internal IDs.
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'
import { createHmac, timingSafeEqual, randomBytes } from 'crypto'

const PORTAL_SECRET = process.env.PORTAL_SECRET || process.env.JWT_SECRET || 'portal-secret'
const PORTAL_TTL_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

function signToken(payload: object): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig  = createHmac('sha256', PORTAL_SECRET).update(data).digest('hex')
  return `${data}.${sig}`
}

function verifyToken(token: string): { valid: boolean; payload?: any } {
  const [data, sig] = token.split('.')
  if (!data || !sig) return { valid: false }
  const expected = createHmac('sha256', PORTAL_SECRET).update(data).digest('hex')
  try {
    const match = timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'))
    if (!match) return { valid: false }
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString())
    if (Date.now() - payload.issuedAt > PORTAL_TTL_MS) return { valid: false }
    return { valid: true, payload }
  } catch {
    return { valid: false }
  }
}

// ── POST — generate portal link ──────────────────────────────────────────────
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  let body: { convertId: string }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  const convert = await prisma.convert.findFirst({
    where:  { id: body.convertId, clientId: user.clientId },
    select: { id: true, firstName: true },
  })
  if (!convert) return NextResponse.json({ error: 'Convert not found' }, { status: 404 })

  const token = signToken({
    convertId: convert.id,
    clientId:  user.clientId,
    nonce:     randomBytes(8).toString('hex'),
    issuedAt:  Date.now(),
  })

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  return NextResponse.json({
    token,
    url:       `${baseUrl}/portal/${token}`,
    expiresAt: new Date(Date.now() + PORTAL_TTL_MS).toISOString(),
  })
}

// ── GET — validate token and return convert data ──────────────────────────────
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token')
  if (!token) return NextResponse.json({ error: 'token required' }, { status: 400 })

  const { valid, payload } = verifyToken(token)
  if (!valid) return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 })

  const convert = await prisma.convert.findFirst({
    where:  { id: payload.convertId, clientId: payload.clientId },
    select: {
      id:           true,
      firstName:    true,
      lastName:     true,
      photo:        true,
      stage:        true,
      healthScore:  true,
      phone:        true,
      email:        true,
      address:      true,
      createdAt:    true,
      convertMilestones: {
        where:   { status: 'verified' },
        select:  { milestone: { select: { name: true, category: true } }, completedAt: true },
        orderBy: { completedAt: 'asc' },
      },
      attendance: {
        orderBy: { createdAt: 'desc' },
        take:    10,
        select:  { present: true, createdAt: true, service: { select: { date: true, title: true } } },
      },
      tasks: {
        where:  { status: 'pending' },
        select: { id: true, title: true, dueDate: true, priority: true },
        take:   5,
      },
    },
  })

  if (!convert) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({ convert, payload: { clientId: payload.clientId } })
}
