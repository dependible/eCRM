import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/batches - List all batches
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const eventType = searchParams.get('eventType')

    const where: Record<string, unknown> = { clientId: user.clientId }
    if (status) where.status = status
    if (eventType) where.eventType = eventType

    const batches = await db.convertBatch.findMany({
      where,
      include: {
        sequence: { select: { id: true, name: true } },
        _count: { select: { converts: true, memberSubmissions: true } }
      },
      orderBy: { eventDate: 'desc' },
      take: 50
    })

    return NextResponse.json({ batches })
  } catch (error) {
    console.error('Error fetching batches:', error)
    return NextResponse.json({ error: 'Failed to fetch batches' }, { status: 500 })
  }
}

// POST /api/batches - Create a new batch with converts
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const { 
      name, 
      eventType, 
      eventDate, 
      location, 
      description, 
      sequenceId, 
      converts,
      submittedBy 
    } = body

    const clientId = user.clientId

    // Create event source name
    const sourceName = name || `${eventType.replace('_', ' ')} - ${new Date(eventDate).toLocaleDateString()}`

    // Create or find source
    let source = await db.convertSource.findFirst({
      where: { clientId, name: sourceName }
    })

    if (!source) {
      source = await db.convertSource.create({
        data: {
          clientId,
          name: sourceName,
          description: `Event: ${eventType}`,
          isActive: true
        }
      })
    }

    // Get a default worker for assignment
    const defaultWorker = await db.user.findFirst({
      where: { clientId, isActive: true }
    })

    // Create batch with converts
    const batch = await db.convertBatch.create({
      data: {
        clientId,
        name: sourceName,
        eventType,
        eventDate: new Date(eventDate),
        location,
        description,
        sequenceId,
        submittedBy,
        status: 'pending',
        totalConverts: converts?.length || 0
      }
    })

    // Create converts if provided
    let createdConverts: any[] = []
    if (converts && converts.length > 0) {
      createdConverts = await Promise.all(
        converts.map((convertData: any) => 
          db.convert.create({
            data: {
              clientId,
              firstName: convertData.firstName,
              lastName: convertData.lastName,
              email: convertData.email || null,
              phone: convertData.phone || null,
              whatsapp: convertData.whatsapp || null,
              address: convertData.address || null,
              city: convertData.city || null,
              gender: convertData.gender || null,
              notes: convertData.notes || null,
              sourceId: source!.id,
              batchId: batch.id,
              stage: 'new',
              healthScore: 50,
              assignedWorkerId: defaultWorker?.id,
              // Handle sequence exclusion
              excludedFromSequence: convertData.excludeFromSequence || false,
              exclusionReason: convertData.exclusionReason || null
            }
          })
        )
      )

      // Enroll in sequence if specified (only for converts not excluded)
      if (sequenceId) {
        const eligibleConverts = createdConverts.filter(c => !c.excludedFromSequence)
        await Promise.all(
          eligibleConverts.map(convert =>
            db.sequenceEnrollment.create({
              data: {
                sequenceId,
                convertId: convert.id,
                status: 'active'
              }
            })
          )
        )
        
        // Log excluded converts for follow-up
        const excludedConverts = createdConverts.filter(c => c.excludedFromSequence)
        if (excludedConverts.length > 0) {
          await db.activityStream.createMany({
            data: excludedConverts.map(convert => ({
              clientId,
              entityType: 'Convert',
              entityId: convert.id,
              action: 'excluded_from_sequence',
              description: `Excluded from automated sequence: ${convert.exclusionReason || 'No reason provided'}`,
              isPublic: false
            }))
          })
        }
      }

      // Update batch status
      await db.convertBatch.update({
        where: { id: batch.id },
        data: { status: 'completed', totalConverts: createdConverts.length }
      })
    }

    // Return the created batch
    const result = await db.convertBatch.findUnique({
      where: { id: batch.id },
      include: {
        sequence: true,
        converts: {
          include: {
            source: { select: { id: true, name: true } }
          }
        }
      }
    })

    return NextResponse.json({ batch: result })
  } catch (error) {
    console.error('Error creating batch:', error)
    return NextResponse.json({ error: 'Failed to create batch' }, { status: 500 })
  }
}
