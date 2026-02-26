/**
 * PATCH /api/portal/update?token=...
 *
 * Allows a convert to update their own contact details via their portal token.
 * Only phone, email, and address are updatable — no sensitive fields.
 */

import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'
import { createHmac, timingSafeEqual } from 'crypto'

const PORTAL_SECRET = process.env.PORTAL_SECRET || process.env.JWT_SECRET || 'portal-secret'
const PORTAL_TTL_MS = 30 * 24 * 60 * 60 * 1000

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

export async function PATCH(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token')
  if (!token) return NextResponse.json({ error: 'token required' }, { status: 400 })

  const { valid, payload } = verifyToken(token)
  if (!valid) return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 })

  let body: { phone?: string; email?: string; address?: string }
  try { body = await request.json() }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }) }

  // Only allow safe fields
  const data: Record<string, string> = {}
  if (body.phone   !== undefined) data.phone   = body.phone
  if (body.email   !== undefined) data.email   = body.email
  if (body.address !== undefined) data.address = body.address

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'No updatable fields provided' }, { status: 400 })
  }

  try {
    await prisma.convert.update({
      where: { id: payload.convertId },
      data,
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[PATCH /api/portal/update]', err)
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}
