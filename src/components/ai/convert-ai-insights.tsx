'use client'

/**
 * ConvertAiInsights — Embedded AI insight card for convert profiles
 *
 * Lazy-loads on first expansion; caches result for the session.
 * Shows 3 insight cards: positive (green), warning (amber), action (blue).
 */

import { useState } from 'react'
import { Sparkles, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2, Lightbulb, RefreshCw, Loader2 } from 'lucide-react'

interface Insight {
  title: string
  body:  string
  type:  'positive' | 'warning' | 'action'
}

interface InsightData {
  insights:    Insight[]
  generatedAt: string
  context: {
    healthScore:        number
    stage:              string
    attendanceRate:     number | null
    avgSentiment:       number | null
    verifiedMilestones: number
    overdueTasks:       number
  }
}

interface ConvertAiInsightsProps {
  convertId: string
}

const TYPE_CONFIG = {
  positive: {
    icon:   CheckCircle2,
    bg:     'bg-emerald-50 dark:bg-emerald-950/30',
    border: 'border-emerald-200 dark:border-emerald-800',
    icon_c: 'text-emerald-600 dark:text-emerald-400',
    title:  'text-emerald-800 dark:text-emerald-300',
  },
  warning: {
    icon:   AlertTriangle,
    bg:     'bg-amber-50 dark:bg-amber-950/30',
    border: 'border-amber-200 dark:border-amber-800',
    icon_c: 'text-amber-600 dark:text-amber-400',
    title:  'text-amber-800 dark:text-amber-300',
  },
  action: {
    icon:   Lightbulb,
    bg:     'bg-blue-50 dark:bg-blue-950/30',
    border: 'border-blue-200 dark:border-blue-800',
    icon_c: 'text-blue-600 dark:text-blue-400',
    title:  'text-blue-800 dark:text-blue-300',
  },
}

export function ConvertAiInsights({ convertId }: ConvertAiInsightsProps) {
  const [expanded, setExpanded]   = useState(false)
  const [data,     setData]       = useState<InsightData | null>(null)
  const [loading,  setLoading]    = useState(false)
  const [error,    setError]      = useState<string | null>(null)

  async function loadInsights() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/ai/insights?convertId=${convertId}`)
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to load insights')
      setData(await res.json())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  function toggle() {
    if (!expanded && !data) loadInsights()
    setExpanded((v) => !v)
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header toggle */}
      <button
        onClick={toggle}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-500" />
          <span className="text-sm font-semibold">AI Insights</span>
          <span className="text-xs bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 px-1.5 py-0.5 rounded-full">
            Beta
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {/* Content */}
      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
          {loading && (
            <div className="flex items-center justify-center py-6 gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Generating insights…</span>
            </div>
          )}

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
              {error}
              <button
                onClick={loadInsights}
                className="ml-2 underline hover:no-underline"
              >
                Retry
              </button>
            </div>
          )}

          {data && !loading && (
            <>
              {data.insights.map((insight, i) => {
                const cfg  = TYPE_CONFIG[insight.type]
                const Icon = cfg.icon
                return (
                  <div
                    key={i}
                    className={`rounded-lg border p-3 flex gap-3 ${cfg.bg} ${cfg.border}`}
                  >
                    <Icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${cfg.icon_c}`} />
                    <div>
                      <p className={`text-xs font-semibold mb-0.5 ${cfg.title}`}>
                        {insight.title}
                      </p>
                      <p className="text-xs text-muted-foreground">{insight.body}</p>
                    </div>
                  </div>
                )
              })}

              {/* Context row */}
              <div className="flex flex-wrap gap-2 pt-1">
                {data.context.attendanceRate !== null && (
                  <span className="text-xs bg-muted px-2 py-1 rounded-full">
                    Attendance {data.context.attendanceRate}%
                  </span>
                )}
                <span className="text-xs bg-muted px-2 py-1 rounded-full">
                  {data.context.verifiedMilestones} milestone{data.context.verifiedMilestones !== 1 ? 's' : ''}
                </span>
                {data.context.overdueTasks > 0 && (
                  <span className="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-1 rounded-full">
                    {data.context.overdueTasks} overdue task{data.context.overdueTasks > 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-muted-foreground">
                  Generated {new Date(data.generatedAt).toLocaleTimeString()}
                </span>
                <button
                  onClick={loadInsights}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  <RefreshCw className="h-3 w-3" /> Refresh
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
