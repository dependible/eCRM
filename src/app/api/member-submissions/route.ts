import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

// GET /api/member-submissions - List member submissions
export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: Record<string, unknown> = { clientId: user.clientId }
    if (status) where.status = status

    const submissions = await db.memberSubmission.findMany({
      where,
      include: {
        batch: {
          include: {
            sequence: { select: { id: true, name: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 100
    })

    return NextResponse.json({ submissions })
  } catch (error) {
    console.error('Error fetching member submissions:', error)
    return NextResponse.json({ error: 'Failed to fetch submissions' }, { status: 500 })
  }
}

// POST /api/member-submissions - Submit a new convert from member
export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) {
    return authResult.error
  }
  const { user } = authResult

  try {
    const body = await request.json()
    const {
      // Submitter info
      submitterName,
      submitterPhone,
      submitterEmail,
      // Convert info
      convertFirstName,
      convertLastName,
      convertPhone,
      convertWhatsapp,
      convertEmail,
      convertAddress,
      convertNotes
    } = body

    const clientId = user.clientId

    // Check for duplicates
    const existingConvert = await db.convert.findFirst({
      where: {
        clientId,
        OR: [
          { phone: convertPhone },
          { whatsapp: convertWhatsapp },
          { email: convertEmail }
        ].filter(Boolean)
      }
    })

    if (existingConvert) {
      // Create submission as duplicate
      const submission = await db.memberSubmission.create({
        data: {
          clientId,
          submitterName,
          submitterPhone,
          submitterEmail,
          convertFirstName,
          convertLastName,
          convertPhone,
          convertWhatsapp,
          convertEmail,
          convertAddress,
          convertNotes,
          status: 'duplicate',
          convertId: existingConvert.id,
          processedAt: new Date()
        }
      })

      return NextResponse.json({ 
        submission,
        message: 'This person already exists in our system',
        existingConvert: {
          id: existingConvert.id,
          name: `${existingConvert.firstName} ${existingConvert.lastName}`
        }
      })
    }

    // Create new submission
    const submission = await db.memberSubmission.create({
      data: {
        clientId,
        submitterName,
        submitterPhone,
        submitterEmail,
        convertFirstName,
        convertLastName,
        convertPhone,
        convertWhatsapp,
        convertEmail,
        convertAddress,
        convertNotes,
        status: 'pending'
      }
    })

    return NextResponse.json({ 
      submission,
      message: 'Thank you! Your submission has been received and will be processed shortly.'
    })
  } catch (error) {
    console.error('Error creating member submission:', error)
    return NextResponse.json({ error: 'Failed to submit' }, { status: 500 })
  }
}
