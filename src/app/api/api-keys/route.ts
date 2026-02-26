import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { randomBytes } from 'crypto'
import { requireAuth } from '@/lib/auth'

// Generate a secure API key
function generateApiKey(): string {
  return `dep_${randomBytes(32).toString('hex')}`
}

// GET /api/api-keys - List all API keys
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const apiKeys = await db.apiKey.findMany({
      where: { clientId: user.clientId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        key: false, // Don't return the full key
        keyPrefix: true,
        scopes: true,
        rateLimit: true,
        lastUsedAt: true,
        expiresAt: true,
        isActive: true,
        createdAt: true
      }
    })

    return NextResponse.json({ apiKeys })
  } catch (error) {
    console.error('Error fetching API keys:', error)
    return NextResponse.json({ error: 'Failed to fetch API keys' }, { status: 500 })
  }
}

// POST /api/api-keys - Create a new API key
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const body = await request.json()
    const { name, scopes, rateLimit, expiresAt } = body

    const key = generateApiKey()
    const keyPrefix = key.substring(0, 12) + '...'

    const apiKey = await db.apiKey.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        name,
        key,
        keyPrefix,
        scopes: JSON.stringify(scopes || []),
        rateLimit: rateLimit || 1000,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive: true
      }
    })

    // Return the full key only on creation
    return NextResponse.json({ 
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        key, // Full key - only shown once!
        scopes: apiKey.scopes,
        rateLimit: apiKey.rateLimit,
        expiresAt: apiKey.expiresAt,
        createdAt: apiKey.createdAt
      },
      warning: 'Store this key securely. It will not be shown again.'
    })
  } catch (error) {
    console.error('Error creating API key:', error)
    return NextResponse.json({ error: 'Failed to create API key' }, { status: 500 })
  }
}
