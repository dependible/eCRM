import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { AlertSeverity, AlertStatus } from '@prisma/client'
import { requireAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }

    const { user } = authResult
    const { searchParams } = new URL(request.url)
    const severity = searchParams.get('severity')
    const status = searchParams.get('status')
    
    const where: any = { clientId: user.clientId }
    
    if (severity && severity !== 'all') {
      where.severity = severity as AlertSeverity
    }
    
    if (status && status !== 'all') {
      where.status = status as AlertStatus
    }

    const alerts = await db.alert.findMany({
      where,
      include: {
        convert: {
          select: { 
            id: true, 
            firstName: true, 
            lastName: true, 
            healthScore: true,
            stage: true,
            phone: true,
            email: true
          }
        },
        user: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 100
    })

    return NextResponse.json({ alerts })
  } catch (error) {
    console.error('Get alerts error:', error)
    return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 })
  }
}
