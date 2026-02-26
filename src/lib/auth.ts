import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { db } from './db'

const _DEFAULT_SECRET = 'dependify-crm-jwt-secret-key-change-in-production'
const _JWT_SECRET_RAW = process.env.JWT_SECRET

// Enforce a strong secret in production — crash fast rather than run insecurely
if (!_JWT_SECRET_RAW || _JWT_SECRET_RAW === _DEFAULT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      '[Auth] FATAL: JWT_SECRET is not set or is using the insecure default value. ' +
      'Set a strong random JWT_SECRET in your environment variables before deploying.'
    )
  } else {
    console.warn(
      '[Auth] WARNING: JWT_SECRET is using the default insecure value. ' +
      'Add JWT_SECRET to your .env file for local development.'
    )
  }
}

const JWT_SECRET = _JWT_SECRET_RAW ?? _DEFAULT_SECRET
const JWT_EXPIRES_IN = '15m' // Access token expires in 15 minutes
const REFRESH_TOKEN_EXPIRES_IN = '7d' // Refresh token expires in 7 days

export interface JWTPayload {
  userId: string
  email: string
  clientId: string
  iat: number
  exp: number
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: string
  clientId: string
  permissions: string[]
}

/**
 * Generate JWT access token
 */
export function generateAccessToken(userId: string, email: string, clientId: string): string {
  return jwt.sign(
    { userId, email, clientId },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

/**
 * Generate refresh token
 */
export function generateRefreshToken(userId: string): string {
  return jwt.sign(
    { userId, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
  )
}

/**
 * Verify JWT token and return payload
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch (error) {
    return null
  }
}

/**
 * Extract token from request (cookie or Authorization header)
 */
export function extractToken(request: NextRequest): string | null {
  // First, try to get token from cookie
  const cookieToken = request.cookies.get('auth_token')?.value
  if (cookieToken) {
    return cookieToken
  }

  // Then, try Authorization header
  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }

  return null
}

/**
 * Get authenticated user from request
 */
export async function getAuthUser(request: NextRequest): Promise<AuthUser | null> {
  const token = extractToken(request)
  
  if (!token) {
    return null
  }

  const payload = verifyToken(token)
  
  if (!payload) {
    return null
  }

  // Fetch user from database to ensure they still exist and are active
  const user = await db.user.findUnique({
    where: { 
      id: payload.userId,
      isActive: true 
    },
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

  if (!user) {
    return null
  }

  // Verify client matches token
  if (user.clientId !== payload.clientId) {
    return null
  }

  const permissions = user.userRoles.flatMap(ur =>
    ur.role.rolePermissions.map(rp => rp.permission.name)
  )

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    clientId: user.clientId,
    permissions: [...new Set(permissions)]
  }
}

/**
 * Authentication middleware - returns user or error response
 */
export async function requireAuth(request: NextRequest): Promise<{ user: AuthUser } | { error: NextResponse }> {
  const user = await getAuthUser(request)
  
  if (!user) {
    return {
      error: NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }
  }

  return { user }
}

/**
 * Check if user has specific permission
 */
export function hasPermission(user: AuthUser, permission: string): boolean {
  return user.permissions.includes(permission) || user.permissions.includes('*')
}

/**
 * Check if user has any of the specified permissions
 */
export function hasAnyPermission(user: AuthUser, permissions: string[]): boolean {
  return permissions.some(p => hasPermission(user, p))
}

/**
 * Authorization middleware - returns user or error response if lacking permission
 */
export async function requirePermission(
  request: NextRequest, 
  permission: string
): Promise<{ user: AuthUser } | { error: NextResponse }> {
  const authResult = await requireAuth(request)
  
  if ('error' in authResult) {
    return authResult
  }

  if (!hasPermission(authResult.user, permission)) {
    return {
      error: NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }
  }

  return authResult
}

/**
 * Create auth cookie options
 */
export function getAuthCookieOptions(): {
  httpOnly: boolean
  secure: boolean
  sameSite: 'strict' | 'lax' | 'none'
  path: string
  maxAge: number
} {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 15 * 60 // 15 minutes in seconds
  }
}

/**
 * Create refresh cookie options
 */
export function getRefreshCookieOptions(): {
  httpOnly: boolean
  secure: boolean
  sameSite: 'strict' | 'lax' | 'none'
  path: string
  maxAge: number
} {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 // 7 days in seconds
  }
}
