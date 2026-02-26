'use client'

/**
 * CohortRetentionChart
 *
 * Renders a heat-map style cohort retention table + summary cards.
 * -1 in the data means "data not yet available" (future period).
 */

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Minus, Loader2 } from 'lucide-react'

interface CohortRow {
  cohort: string
  size:   number
  m1:     number
  m2:     number
  m3:     number
  m6:     number
  m12:    number
}

interface CohortData {
  cohorts: CohortRow[]
  summary: {
    avgRetention1Month:  number | null
    avgRetention3Month:  number | null
    avgRetention6Month:  number | null
    totalInCohorts:      number
  }
}

const COLUMNS: { key: keyof CohortRow; label: string }[] = [
  { key: 'm1',  label: '1 mo' },
  { key: 'm2',  label: '2 mo' },
  { key: 'm3',  label: '3 mo' },
  { key: 'm6',  label: '6 mo' },
  { key: 'm12', label: '12 mo' },
]

function retentionColor(pct: number): string {
  if (pct < 0)  return 'bg-muted/30 text-muted-foreground'
  if (pct >= 80) return 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
  if (pct >= 60) return 'bg-blue-500/20 text-blue-700 dark:text-blue-400'
  if (pct >= 40) return 'bg-amber-500/20 text-amber-700 dark:text-amber-400'
  return 'bg-red-500/20 text-red-700 dark:text-red-400'
}

function TrendIcon({ value }: { value: number | null }) {
  if (value === null) return <Minus className="h-3 w-3 text-muted-foreground" />
  if (value >= 65)    return <TrendingUp className="h-3 w-3 text-emerald-500" />
  if (value < 40)     return <TrendingDown className="h-3 w-3 text-red-500" />
  return <Minus className="h-3 w-3 text-amber-500" />
}

export function CohortRetentionChart() {
  const [data,    setData]    = useState<CohortData | null>(null)
  const [loading, setLoading] = useState(true)
  const [months,  setMonths]  = useState(6)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/analytics/cohort?months=${months}`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [months])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!data || data.cohorts.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        No cohort data available yet. Add converts to see retention trends.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Cohort Retention</h3>
        <select
          value={months}
          onChange={(e) => setMonths(Number(e.target.value))}
          className="text-xs border rounded-md px-2 py-1 bg-background"
        >
          <option value={3}>Last 3 months</option>
          <option value={6}>Last 6 months</option>
          <option value={12}>Last 12 months</option>
          <option value={24}>Last 24 months</option>
        </select>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: '1-Month Retention',  value: data.summary.avgRetention1Month },
          { label: '3-Month Retention',  value: data.summary.avgRetention3Month },
          { label: '6-Month Retention',  value: data.summary.avgRetention6Month },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-lg border bg-card p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <TrendIcon value={value} />
            </div>
            <p className="text-2xl font-bold">
              {value !== null ? `${value}%` : '—'}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Heatmap table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="text-left px-3 py-2 font-medium w-24">Cohort</th>
              <th className="text-center px-2 py-2 font-medium w-12">Size</th>
              {COLUMNS.map((c) => (
                <th key={c.key} className="text-center px-2 py-2 font-medium w-14">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.cohorts.map((row, i) => (
              <tr key={row.cohort} className={i % 2 === 0 ? '' : 'bg-muted/20'}>
                <td className="px-3 py-2 font-medium">{row.cohort}</td>
                <td className="px-2 py-2 text-center text-muted-foreground">{row.size}</td>
                {COLUMNS.map((c) => {
                  const val = row[c.key] as number
                  return (
                    <td key={c.key} className="px-2 py-2 text-center">
                      {val < 0 ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-xs font-medium ${retentionColor(val)}`}
                        >
                          {val}%
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        Total converts across cohorts: <strong>{data.summary.totalInCohorts}</strong>
        {' · '}— indicates data not yet available (period hasn't elapsed).
      </p>
    </div>
  )
}
