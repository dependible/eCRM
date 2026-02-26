import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/donations - List all donations
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const { searchParams } = new URL(request.url)
    const convertId = searchParams.get('convertId')
    const status = searchParams.get('status')

    const where: Record<string, unknown> = { clientId: user.clientId }
    if (convertId) where.convertId = convertId
    if (status) where.status = status

    const donations = await db.donation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        convert: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true
          }
        }
      },
      take: 100
    })

    // Calculate stats
    const stats = await db.donation.aggregate({
      where,
      _count: true,
      _sum: { amount: true }
    })

    return NextResponse.json({ 
      donations,
      stats: {
        total: stats._count,
        totalAmount: stats._sum.amount || 0
      }
    })
  } catch (error) {
    console.error('Error fetching donations:', error)
    return NextResponse.json({ error: 'Failed to fetch donations' }, { status: 500 })
  }
}

// POST /api/donations - Create a new donation
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult

    const body = await request.json()
    const { convertId, amount, currency, paymentMethod, paymentProvider, reference, status, metadata } = body

    const donation = await db.donation.create({
      data: {
        clientId: user.clientId,
        convertId,
        amount,
        currency: currency || 'NGN',
        paymentMethod,
        paymentProvider,
        reference,
        status: status || 'pending',
        metadata: metadata ? JSON.stringify(metadata) : null
      }
    })

    // Log activity
    await db.activityStream.create({
      data: {
        clientId: user.clientId,
        userId: user.id,
        convertId,
        entityType: 'Donation',
        entityId: donation.id,
        action: 'create',
        description: `Donation of ${currency || 'NGN'} ${amount} recorded`
      }
    })

    return NextResponse.json({ donation })
  } catch (error) {
    console.error('Error creating donation:', error)
    return NextResponse.json({ error: 'Failed to create donation' }, { status: 500 })
  }
}
