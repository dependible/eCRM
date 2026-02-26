/**
 * Weekly Report Service
 *
 * Generates and emails a weekly ministry summary to each client's admin users.
 * Triggered by the scheduler (weekly_report job — every Sunday at midnight).
 *
 * Report includes:
 *   - New converts this week vs last week
 *   - Attendance rate comparison
 *   - Health score changes
 *   - Stage transitions
 *   - Top worker activity
 *   - Converts at risk
 */

import { db } from '@/lib/db'
import { sendEmail } from '@/services/email'

interface WeeklyStats {
  clientId:         string
  clientName:       string
  newConverts:      number
  newConvertsLast:  number
  totalConverts:    number
  atRisk:           number
  avgHealthScore:   number
  attendanceRate:   number | null
  stageTransitions: { stage: string; count: number }[]
  topWorkers:       { name: string; interactions: number }[]
  criticalConverts: { name: string; healthScore: number; stage: string }[]
}

async function buildStats(clientId: string): Promise<WeeklyStats | null> {
  const client = await db.client.findUnique({
    where:  { id: clientId },
    select: { id: true, name: true },
  })
  if (!client) return null

  const now       = new Date()
  const weekStart = new Date(now); weekStart.setDate(weekStart.getDate() - 7); weekStart.setHours(0,0,0,0)
  const twoWeeks  = new Date(now); twoWeeks.setDate(twoWeeks.getDate() - 14); twoWeeks.setHours(0,0,0,0)

  const [
    newThisWeek,
    newLastWeek,
    allConverts,
    attendanceThisWeek,
    servicesThisWeek,
    workerActivity,
  ] = await Promise.all([
    db.convert.count({ where: { clientId, createdAt: { gte: weekStart } } }),
    db.convert.count({ where: { clientId, createdAt: { gte: twoWeeks, lt: weekStart } } }),
    db.convert.findMany({
      where:  { clientId },
      select: { id: true, firstName: true, lastName: true, healthScore: true, stage: true },
    }),
    db.attendance.count({ where: { clientId, createdAt: { gte: weekStart }, present: true } }),
    db.service.count({ where: { clientId, date: { gte: weekStart } } }),
    db.interaction.groupBy({
      by:      ['userId'],
      where:   { clientId, createdAt: { gte: weekStart } },
      _count:  { id: true },
      orderBy: { _count: { id: 'desc' } },
      take:    5,
    }),
  ])

  const avgHealthScore = allConverts.length
    ? Math.round(allConverts.reduce((s, c) => s + c.healthScore, 0) / allConverts.length)
    : 0

  const atRisk = allConverts.filter((c) => c.healthScore < 50).length

  const criticalConverts = allConverts
    .filter((c) => c.healthScore < 40)
    .sort((a, b) => a.healthScore - b.healthScore)
    .slice(0, 5)
    .map((c) => ({ name: `${c.firstName} ${c.lastName}`, healthScore: c.healthScore, stage: c.stage }))

  const attendanceRate = servicesThisWeek > 0 && allConverts.length > 0
    ? Math.round((attendanceThisWeek / (servicesThisWeek * allConverts.length)) * 100)
    : null

  // Resolve worker names
  const userIds  = workerActivity.map((w) => w.userId).filter(Boolean) as string[]
  const users    = await db.user.findMany({
    where:  { id: { in: userIds } },
    select: { id: true, name: true },
  })
  const userMap  = Object.fromEntries(users.map((u) => [u.id, u.name]))
  const topWorkers = workerActivity.map((w) => ({
    name:         w.userId ? (userMap[w.userId] ?? 'Unknown') : 'System',
    interactions: w._count.id,
  }))

  // Stage distribution (simplified)
  const stageGroups: Record<string, number> = {}
  for (const c of allConverts) {
    stageGroups[c.stage] = (stageGroups[c.stage] ?? 0) + 1
  }
  const stageTransitions = Object.entries(stageGroups)
    .map(([stage, count]) => ({ stage: stage.replace(/_/g, ' '), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  return {
    clientId:         client.id,
    clientName:       client.name,
    newConverts:      newThisWeek,
    newConvertsLast:  newLastWeek,
    totalConverts:    allConverts.length,
    atRisk,
    avgHealthScore,
    attendanceRate,
    stageTransitions,
    topWorkers,
    criticalConverts,
  }
}

function buildEmailHtml(stats: WeeklyStats): string {
  const growth = stats.newConverts - stats.newConvertsLast
  const growthStr = growth >= 0 ? `+${growth}` : `${growth}`
  const weekOf = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  const criticalRows = stats.criticalConverts.length > 0
    ? stats.criticalConverts
        .map((c) => `<tr><td style="padding:4px 8px">${c.name}</td><td style="padding:4px 8px;color:#ef4444;font-weight:600">${c.healthScore}</td><td style="padding:4px 8px;text-transform:capitalize">${c.stage}</td></tr>`)
        .join('')
    : '<tr><td colspan="3" style="padding:8px;color:#6b7280;text-align:center">No critical converts this week 🎉</td></tr>'

  const workerRows = stats.topWorkers.length > 0
    ? stats.topWorkers
        .map((w, i) => `<tr><td style="padding:4px 8px">${i + 1}. ${w.name}</td><td style="padding:4px 8px;font-weight:600">${w.interactions}</td></tr>`)
        .join('')
    : '<tr><td colspan="2" style="padding:8px;color:#6b7280">No activity recorded</td></tr>'

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Weekly Ministry Report</title></head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f9fafb;margin:0;padding:24px">
  <div style="max-width:600px;margin:0 auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.1)">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#7c3aed,#6d28d9);padding:32px;color:white">
      <h1 style="margin:0 0 4px;font-size:22px">Weekly Ministry Report</h1>
      <p style="margin:0;opacity:.8;font-size:14px">Week of ${weekOf} · ${stats.clientName}</p>
    </div>

    <!-- KPIs -->
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:#f3f4f6;border-bottom:1px solid #e5e7eb">
      <div style="background:white;padding:20px;text-align:center">
        <div style="font-size:28px;font-weight:700;color:#7c3aed">${stats.newConverts}</div>
        <div style="font-size:12px;color:#6b7280;margin-top:2px">New Converts</div>
        <div style="font-size:11px;color:${growth >= 0 ? '#22c55e' : '#ef4444'};margin-top:2px">${growthStr} vs last week</div>
      </div>
      <div style="background:white;padding:20px;text-align:center">
        <div style="font-size:28px;font-weight:700;color:#3b82f6">${stats.avgHealthScore}</div>
        <div style="font-size:12px;color:#6b7280;margin-top:2px">Avg Health Score</div>
        <div style="font-size:11px;color:#6b7280;margin-top:2px">out of 100</div>
      </div>
      <div style="background:white;padding:20px;text-align:center">
        <div style="font-size:28px;font-weight:700;color:${stats.atRisk > 0 ? '#f59e0b' : '#22c55e'}">${stats.atRisk}</div>
        <div style="font-size:12px;color:#6b7280;margin-top:2px">At Risk</div>
        <div style="font-size:11px;color:#6b7280;margin-top:2px">health score &lt; 50</div>
      </div>
    </div>

    <div style="padding:24px;space-y:16px">
      <!-- Attendance -->
      ${stats.attendanceRate !== null ? `
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:16px;margin-bottom:16px">
        <strong style="color:#15803d">Attendance Rate: ${stats.attendanceRate}%</strong>
        <span style="color:#16a34a;font-size:13px;margin-left:8px">${attendanceThisWeek(stats.attendanceRate)} this week</span>
      </div>` : ''}

      <!-- Critical Converts -->
      <h3 style="font-size:15px;color:#111827;margin:0 0 10px">⚠️ Converts Needing Attention</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px">
        <thead><tr style="background:#f9fafb">
          <th style="text-align:left;padding:6px 8px;color:#6b7280;font-weight:500">Name</th>
          <th style="text-align:left;padding:6px 8px;color:#6b7280;font-weight:500">Health</th>
          <th style="text-align:left;padding:6px 8px;color:#6b7280;font-weight:500">Stage</th>
        </tr></thead>
        <tbody>${criticalRows}</tbody>
      </table>

      <!-- Top Workers -->
      <h3 style="font-size:15px;color:#111827;margin:0 0 10px">🏆 Most Active Workers</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px">
        <thead><tr style="background:#f9fafb">
          <th style="text-align:left;padding:6px 8px;color:#6b7280;font-weight:500">Worker</th>
          <th style="text-align:left;padding:6px 8px;color:#6b7280;font-weight:500">Interactions</th>
        </tr></thead>
        <tbody>${workerRows}</tbody>
      </table>

      <!-- Stage Distribution -->
      <h3 style="font-size:15px;color:#111827;margin:0 0 10px">📊 Stage Breakdown</h3>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:20px">
        ${stats.stageTransitions.map((s) => `
          <span style="background:#f3f4f6;border-radius:20px;padding:4px 12px;font-size:12px;color:#374151">
            ${s.stage}: <strong>${s.count}</strong>
          </span>`).join('')}
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#f9fafb;border-top:1px solid #e5e7eb;padding:16px 24px;text-align:center">
      <p style="margin:0;font-size:12px;color:#9ca3af">
        Dependify Evangelism CRM · Auto-generated weekly report
        <br>To unsubscribe, update your notification preferences in Settings.
      </p>
    </div>
  </div>
</body>
</html>`
}

function attendanceThisWeek(rate: number): string {
  if (rate >= 80) return 'Excellent turnout'
  if (rate >= 60) return 'Good turnout'
  if (rate >= 40) return 'Moderate turnout'
  return 'Low turnout'
}

export async function sendWeeklyReports(): Promise<{ sent: number; errors: string[] }> {
  const errors: string[] = []
  let sent = 0

  const clients = await db.client.findMany({ select: { id: true } })

  for (const client of clients) {
    try {
      // Get admin / pastor emails
      const admins = await db.user.findMany({
        where: {
          clientId: client.id,
          isActive: true,
          roles: {
            some: {
              role: { name: { in: ['admin', 'super_admin', 'pastor'] } },
            },
          },
        },
        select: { email: true, name: true },
      })

      if (admins.length === 0) continue

      const stats = await buildStats(client.id)
      if (!stats) continue

      const html = buildEmailHtml(stats)
      const subject = `📊 Weekly Ministry Report — ${stats.clientName}`

      for (const admin of admins) {
        if (!admin.email) continue
        try {
          await sendEmail({
            to:      admin.email,
            subject,
            html,
            text:    `Weekly Ministry Report for ${stats.clientName}\n\nNew Converts: ${stats.newConverts}\nAvg Health Score: ${stats.avgHealthScore}\nAt Risk: ${stats.atRisk}\n`,
          })
          sent++
        } catch (e) {
          errors.push(`Email to ${admin.email}: ${e}`)
        }
      }
    } catch (e) {
      errors.push(`Client ${client.id}: ${e}`)
    }
  }

  return { sent, errors }
}
