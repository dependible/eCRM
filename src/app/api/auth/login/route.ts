import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { generateAccessToken, generateRefreshToken, getAuthCookieOptions, getRefreshCookieOptions } from '@/lib/auth'

// ── Simple in-memory rate limiter (per IP, tracks failed attempts only) ─────
// For multi-server deployments, swap this Map for a Redis-backed store.
const failedAttempts = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000 // 15-minute sliding window
const MAX_FAILED_ATTEMPTS = 10               // Lock after 10 failed attempts

function getRateLimitKey(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    req.headers.get('x-real-ip') ??
    'unknown'
  )
}

function isRateLimited(key: string): boolean {
  const now = Date.now()
  const record = failedAttempts.get(key)
  if (!record || now > record.resetAt) return false
  return record.count >= MAX_FAILED_ATTEMPTS
}

function recordFailedAttempt(key: string): void {
  const now = Date.now()
  const record = failedAttempts.get(key)
  if (!record || now > record.resetAt) {
    failedAttempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
  } else {
    record.count++
  }
}

function clearFailedAttempts(key: string): void {
  failedAttempts.delete(key)
}

// POST /api/auth/login
export async function POST(request: NextRequest) {
  const ipKey = getRateLimitKey(request)

  // Block brute-force attacks before touching the database
  if (isRateLimited(ipKey)) {
    return NextResponse.json(
      { error: 'Too many failed login attempts. Please try again in 15 minutes.' },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    const user = await db.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: {
        client: true,
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: { permission: true }
                }
              }
            }
          }
        }
      }
    })

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    const validPassword = await bcrypt.compare(password, user.password)
    if (!validPassword) {
      recordFailedAttempt(ipKey)
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Successful login — clear any recorded failures for this IP
    clearFailedAttempts(ipKey)

    // Update last login
    await db.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        action: 'login',
        entityType: 'User',
        entityId: user.id,
        ipAddress: request.headers.get('x-forwarded-for') || 
                   request.headers.get('x-real-ip') ||
                   'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    const permissions = user.userRoles.flatMap(ur =>
      ur.role.rolePermissions.map(rp => rp.permission.name)
    )

    // Generate tokens
    const accessToken = generateAccessToken(user.id, user.email, user.clientId)
    const refreshToken = generateRefreshToken(user.id)

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        clientId: user.clientId,
        client: user.client,
        permissions: [...new Set(permissions)]
      }
    })

    // Set auth token as HTTP-only cookie
    response.cookies.set('auth_token', accessToken, getAuthCookieOptions())
    
    // Set refresh token as HTTP-only cookie
    response.cookies.set('refresh_token', refreshToken, getRefreshCookieOptions())

    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
