import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { requireAuth, hasPermission } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult

    const users = await db.user.findMany({
      where: { clientId: user.clientId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatar: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Get users error:', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult

    // Check if user has permission to create users
    if (!hasPermission(user, 'users.create') && user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions to create users' },
        { status: 403 }
      )
    }

    const body = await request.json()
    
    // Validate required fields
    if (!body.email || !body.name || !body.password) {
      return NextResponse.json(
        { error: 'Email, name, and password are required' },
        { status: 400 }
      )
    }

    // Validate password strength
    if (body.password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long' },
        { status: 400 }
      )
    }

    // Check if email exists
    const existing = await db.user.findUnique({
      where: { email: body.email.toLowerCase().trim() }
    })

    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 400 })
    }

    // Hash password with strong salt
    const hashedPassword = await bcrypt.hash(body.password, 12)

    const newUser = await db.user.create({
      data: {
        clientId: user.clientId,
        email: body.email.toLowerCase().trim(),
        name: body.name.trim(),
        role: body.role || 'worker',
        password: hashedPassword,
        isActive: body.isActive ?? true
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true
      }
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        action: 'create',
        entityType: 'User',
        entityId: newUser.id,
        changes: JSON.stringify({ email: newUser.email, name: newUser.name, role: newUser.role }),
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    return NextResponse.json({ user: newUser })
  } catch (error) {
    console.error('Create user error:', error)
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
  }
}
