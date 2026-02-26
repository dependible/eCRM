/**
 * GET /api/visits/route-queue
 *
 * Returns a priority-ordered visit queue for a worker, optionally
 * optimized for geographical routing using a nearest-neighbour heuristic.
 *
 * Query params:
 *   lat        — worker's current latitude  (optional, enables geo-sort)
 *   lng        — worker's current longitude (optional)
 *   limit      — max converts to return (default 10)
 *   date       — ISO date string for filtering tasks (default today)
 *
 * Priority algorithm:
 *   Base score = (100 - healthScore) * 2          -- lower health → higher urgency
 *   + overdueTaskBonus (20 per overdue task, capped at 60)
 *   + daysSinceLastContact * 3  (capped at 90)
 *   + criticalAlertBonus (50 if active critical alert)
 *
 * Geo-optimisation (nearest-neighbour TSP approximation):
 *   If lat/lng provided and converts have address coordinates,
 *   re-orders after the first 3 priority picks to minimise travel distance.
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

interface VisitStop {
  convertId:           string
  firstName:           string
  lastName:            string
  photo:               string | null
  stage:               string
  healthScore:         number
  address:             string | null
  lat:                 number | null
  lng:                 number | null
  priorityScore:       number
  urgencyReason:       string[]
  lastContactDays:     number | null
  overdueTaskCount:    number
  estimatedTravelMins: number | null
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R    = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function nearestNeighbour(
  stops: VisitStop[],
  startLat: number,
  startLng: number,
): VisitStop[] {
  const withCoords  = stops.filter((s) => s.lat !== null && s.lng !== null)
  const withoutCoords = stops.filter((s) => s.lat === null || s.lng === null)

  const ordered: VisitStop[] = []
  const remaining = [...withCoords]
  let curLat = startLat
  let curLng = startLng

  while (remaining.length > 0) {
    let nearestIdx = 0
    let nearestDist = Infinity
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineKm(curLat, curLng, remaining[i].lat!, remaining[i].lng!)
      if (d < nearestDist) { nearestDist = d; nearestIdx = i }
    }
    const next = remaining.splice(nearestIdx, 1)[0]
    next.estimatedTravelMins = Math.round((nearestDist / 40) * 60) // assume 40 km/h average
    curLat = next.lat!
    curLng = next.lng!
    ordered.push(next)
  }

  return [...ordered, ...withoutCoords]
}

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const sp    = request.nextUrl.searchParams
  const lat   = sp.get('lat')  ? parseFloat(sp.get('lat')!)  : null
  const lng   = sp.get('lng')  ? parseFloat(sp.get('lng')!)  : null
  const limit = Math.min(50, parseInt(sp.get('limit') ?? '10', 10))

  const now   = new Date()
  const today = new Date(now); today.setHours(0,0,0,0)

  // Fetch all active converts for this client with recent data
  const converts = await prisma.convert.findMany({
    where: {
      clientId: user.clientId,
      stage:    { notIn: ['inactive', 'transferred'] },
    },
    select: {
      id:        true,
      firstName: true,
      lastName:  true,
      photo:     true,
      stage:     true,
      healthScore: true,
      address:   true,
      lat:       true,
      lng:       true,
      interactions: {
        orderBy: { createdAt: 'desc' },
        take:    1,
        select:  { createdAt: true },
      },
      tasks: {
        where:  { status: 'pending', assignedTo: user.id },
        select: { dueDate: true },
      },
      alerts: {
        where:  { status: 'active', severity: { in: ['critical', 'high'] } },
        select: { severity: true },
        take:   1,
      },
    },
    take: 200,
  })

  const stops: VisitStop[] = converts.map((c) => {
    const urgencyReason: string[] = []

    // Priority scoring
    let score = (100 - c.healthScore) * 2

    // Overdue tasks
    const overdueTasks = c.tasks.filter((t) => t.dueDate && new Date(t.dueDate) < now)
    const overdueBonus  = Math.min(60, overdueTasks.length * 20)
    if (overdueBonus > 0) {
      score += overdueBonus
      urgencyReason.push(`${overdueTasks.length} overdue task${overdueTasks.length > 1 ? 's' : ''}`)
    }

    // Days since last contact
    const lastInteraction  = c.interactions[0]?.createdAt
    const daysSinceLast    = lastInteraction
      ? Math.floor((now.getTime() - new Date(lastInteraction).getTime()) / 86400000)
      : null
    if (daysSinceLast !== null) {
      const recencyBonus = Math.min(90, daysSinceLast * 3)
      score += recencyBonus
      if (daysSinceLast > 14) urgencyReason.push(`${daysSinceLast}d no contact`)
    }

    // Active critical alert
    if (c.alerts.length > 0) {
      score += 50
      urgencyReason.push(`${c.alerts[0].severity} alert active`)
    }

    if (c.healthScore < 40)  urgencyReason.push('critical health')
    else if (c.healthScore < 60) urgencyReason.push('low health')

    return {
      convertId:        c.id,
      firstName:        c.firstName,
      lastName:         c.lastName,
      photo:            c.photo,
      stage:            c.stage,
      healthScore:      c.healthScore,
      address:          c.address ?? null,
      lat:              (c as any).lat ?? null,
      lng:              (c as any).lng ?? null,
      priorityScore:    Math.round(score),
      urgencyReason,
      lastContactDays:  daysSinceLast,
      overdueTaskCount: overdueTasks.length,
      estimatedTravelMins: null,
    }
  })

  // Sort by priority score descending
  stops.sort((a, b) => b.priorityScore - a.priorityScore)

  const topStops = stops.slice(0, limit)

  // Apply nearest-neighbour geo-optimisation if worker location provided
  const optimised =
    lat !== null && lng !== null
      ? nearestNeighbour(topStops, lat, lng)
      : topStops

  return NextResponse.json({
    queue:      optimised,
    total:      stops.length,
    optimised:  lat !== null,
    generatedAt: now.toISOString(),
  })
}
