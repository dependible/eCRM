/**
 * GET /api/analytics/cohort
 *
 * Cohort retention analysis — groups converts by the month they joined
 * and tracks what % of each cohort survived (active attendance or non-Inactive stage)
 * at months 1, 2, 3, 6, and 12 after joining.
 *
 * Query params:
 *   months  — number of cohort months to look back (default 6, max 24)
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

interface CohortRow {
  cohort:    string   // 'YYYY-MM'
  size:      number   // initial cohort size
  m1:        number   // retention % at month 1
  m2:        number
  m3:        number
  m6:        number
  m12:       number
}

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const rawMonths  = request.nextUrl.searchParams.get('months')
  const numMonths  = Math.min(24, Math.max(1, parseInt(rawMonths ?? '6', 10) || 6))

  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - numMonths)
  cutoff.setDate(1)
  cutoff.setHours(0, 0, 0, 0)

  // Fetch all relevant converts with their attendance history
  const converts = await prisma.convert.findMany({
    where: {
      clientId:  user.clientId,
      createdAt: { gte: cutoff },
    },
    select: {
      id:        true,
      createdAt: true,
      stage:     true,
      attendance: {
        select: { createdAt: true, present: true },
        where:  { present: true },
      },
    },
  })

  // Build cohort map
  const cohortMap = new Map<string, typeof converts>()
  for (const c of converts) {
    const key = `${c.createdAt.getFullYear()}-${String(c.createdAt.getMonth() + 1).padStart(2, '0')}`
    if (!cohortMap.has(key)) cohortMap.set(key, [])
    cohortMap.get(key)!.push(c)
  }

  /** True if a convert is "retained" at a given month offset from join date */
  function isRetained(convert: typeof converts[0], monthOffset: number): boolean {
    const targetEnd = new Date(convert.createdAt)
    targetEnd.setMonth(targetEnd.getMonth() + monthOffset + 1)

    // Retained if they have at least one attendance in the window
    const hasAttendance = convert.attendance.some(
      (a) => new Date(a.createdAt) <= targetEnd
    )
    if (hasAttendance) return true

    // Or if still in an active stage (not Inactive/Transferred) and within time window
    if (monthOffset <= 3) {
      return !['inactive', 'transferred'].includes(convert.stage.toLowerCase())
    }
    return false
  }

  const rows: CohortRow[] = []
  const sortedKeys = Array.from(cohortMap.keys()).sort()

  for (const key of sortedKeys) {
    const cohortConverts = cohortMap.get(key)!
    const size           = cohortConverts.length
    if (size === 0) continue

    const pct = (offset: number) => {
      // Only compute if enough time has passed
      const [yr, mo] = key.split('-').map(Number)
      const cohortDate = new Date(yr, mo - 1, 1)
      const now        = new Date()
      const monthsPassed = (now.getFullYear() - cohortDate.getFullYear()) * 12 +
        (now.getMonth() - cohortDate.getMonth())
      if (monthsPassed < offset) return null
      const retained = cohortConverts.filter((c) => isRetained(c, offset)).length
      return Math.round((retained / size) * 100)
    }

    rows.push({
      cohort: key,
      size,
      m1:  pct(1)  ?? -1,
      m2:  pct(2)  ?? -1,
      m3:  pct(3)  ?? -1,
      m6:  pct(6)  ?? -1,
      m12: pct(12) ?? -1,
    })
  }

  // Summary stats
  const latest = rows.slice(-3)
  const avgM1  = latest.filter((r) => r.m1  >= 0).map((r) => r.m1)
  const avgM3  = latest.filter((r) => r.m3  >= 0).map((r) => r.m3)
  const avgM6  = latest.filter((r) => r.m6  >= 0).map((r) => r.m6)

  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null

  return NextResponse.json({
    cohorts: rows,
    summary: {
      avgRetention1Month:  avg(avgM1),
      avgRetention3Month:  avg(avgM3),
      avgRetention6Month:  avg(avgM6),
      totalInCohorts:      rows.reduce((s, r) => s + r.size, 0),
    },
  })
}
