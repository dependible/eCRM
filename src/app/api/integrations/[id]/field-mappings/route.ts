import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/integrations/[id]/field-mappings - Get field mappings for an integration
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const fieldMappings = await db.fieldMapping.findMany({
      where: { integrationId: id },
      orderBy: { externalField: 'asc' }
    })

    return NextResponse.json({ fieldMappings })
  } catch (error) {
    console.error('Error fetching field mappings:', error)
    return NextResponse.json({ error: 'Failed to fetch field mappings' }, { status: 500 })
  }
}

// POST /api/integrations/[id]/field-mappings - Create a field mapping
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { externalField, internalField, transformation } = body

    const fieldMapping = await db.fieldMapping.create({
      data: {
        integrationId: id,
        externalField,
        internalField,
        transformation: transformation ? JSON.stringify(transformation) : null
      }
    })

    return NextResponse.json({ fieldMapping })
  } catch (error) {
    console.error('Error creating field mapping:', error)
    return NextResponse.json({ error: 'Failed to create field mapping' }, { status: 500 })
  }
}

// PUT /api/integrations/[id]/field-mappings - Batch update field mappings
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { mappings } = body

    if (!Array.isArray(mappings)) {
      return NextResponse.json({ error: 'mappings must be an array' }, { status: 400 })
    }

    // Delete existing mappings
    await db.fieldMapping.deleteMany({
      where: { integrationId: id }
    })

    // Create new mappings
    const results = await db.fieldMapping.createMany({
      data: mappings.map(m => ({
        integrationId: id,
        externalField: m.externalField,
        internalField: m.internalField,
        transformation: m.transformation ? JSON.stringify(m.transformation) : null
      }))
    })

    return NextResponse.json({ success: true, count: results.count })
  } catch (error) {
    console.error('Error updating field mappings:', error)
    return NextResponse.json({ error: 'Failed to update field mappings' }, { status: 500 })
  }
}
