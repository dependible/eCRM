import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/integrations/[id]/logs - Get integration sync logs
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const status = searchParams.get('status')
    
    const where: Record<string, unknown> = { integrationId: id }
    if (status) where.status = status

    const logs = await db.integrationSync.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    // Calculate summary stats
    const stats = await db.integrationSync.aggregate({
      where: { integrationId: id },
      _count: true,
      _sum: {
        recordsTotal: true,
        recordsSynced: true,
        recordsFailed: true
      }
    })

    const successRate = stats._count > 0 && stats._sum.recordsTotal 
      ? Math.round(((stats._sum.recordsSynced || 0) / stats._sum.recordsTotal) * 100)
      : 0

    return NextResponse.json({
      logs,
      stats: {
        totalSyncs: stats._count,
        totalRecords: stats._sum.recordsTotal || 0,
        syncedRecords: stats._sum.recordsSynced || 0,
        failedRecords: stats._sum.recordsFailed || 0,
        successRate
      }
    })
  } catch (error) {
    console.error('Error fetching integration logs:', error)
    return NextResponse.json({ error: 'Failed to fetch integration logs' }, { status: 500 })
  }
}
