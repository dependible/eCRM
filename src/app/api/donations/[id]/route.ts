import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/donations/[id] - Get a single donation
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult
    const { id } = await params
    
    const donation = await db.donation.findUnique({
      where: { id, clientId: user.clientId },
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
      }
    })

    if (!donation) {
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 })
    }

    return NextResponse.json({ donation })
  } catch (error) {
    console.error('Error fetching donation:', error)
    return NextResponse.json({ error: 'Failed to fetch donation' }, { status: 500 })
  }
}

// PUT /api/donations/[id] - Update a donation
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult
    const { id } = await params
    const body = await request.json()
    
    // Check ownership
    const existing = await db.donation.findUnique({
      where: { id, clientId: user.clientId }
    })
    if (!existing) {
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 })
    }
    
    const updateData: Record<string, unknown> = {}
    
    if (body.status) updateData.status = body.status
    if (body.amount) updateData.amount = body.amount
    if (body.currency) updateData.currency = body.currency
    if (body.paymentMethod) updateData.paymentMethod = body.paymentMethod
    if (body.metadata) updateData.metadata = JSON.stringify(body.metadata)

    const donation = await db.donation.update({
      where: { id },
      data: updateData
    })

    return NextResponse.json({ donation })
  } catch (error) {
    console.error('Error updating donation:', error)
    return NextResponse.json({ error: 'Failed to update donation' }, { status: 500 })
  }
}

// DELETE /api/donations/[id] - Delete a donation
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth(request)
    if ('error' in authResult) {
      return authResult.error
    }
    const { user } = authResult
    const { id } = await params
    
    // Check ownership
    const existing = await db.donation.findUnique({
      where: { id, clientId: user.clientId }
    })
    if (!existing) {
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 })
    }
    
    await db.donation.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting donation:', error)
    return NextResponse.json({ error: 'Failed to delete donation' }, { status: 500 })
  }
}
