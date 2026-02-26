'use client'

/**
 * GamificationDashboard
 *
 * Shows the current user's:
 *   - Total points + rank on leaderboard
 *   - Active streaks
 *   - Challenge progress (completed + pending)
 *   - Recent point events
 *   - Team leaderboard
 */

import { useState, useEffect } from 'react'
import { Trophy, Zap, Star, TrendingUp, Medal, Loader2, CheckCircle } from 'lucide-react'

interface ChallengeItem {
  id:          string
  name:        string
  description: string
  type:        string
  target:      number
  points:      number
  completed:   boolean
  periodDays?: number
}

interface PointEvent {
  id:        string
  action:    string
  points:    number
  meta:      string | null
  createdAt: string
}

interface LeaderEntry {
  rank:        number
  userId:      string
  name:        string
  avatar:      string | null
  totalPoints: number
  badgeCount:  number
}

interface Badge {
  id:       string
  badgeId:  string
  earnedAt: string
}

interface Streak {
  id:      string
  type:    string
  current: number
  longest: number
}

const TYPE_ICON: Record<string, string> = {
  attendance_streak: '📅',
  follow_up_count:   '📞',
  testimony_count:   '✨',
  prayer_count:      '🙏',
  convert_stage:     '🌱',
}

function ProgressBar({ pct, color = 'bg-primary' }: { pct: number; color?: string }) {
  return (
    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  )
}

export function GamificationDashboard() {
  const [data,        setData]        = useState<any>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderEntry[]>([])
  const [loading,     setLoading]     = useState(true)
  const [tab,         setTab]         = useState<'challenges' | 'leaderboard' | 'history'>('challenges')

  useEffect(() => {
    Promise.all([
      fetch('/api/challenges').then((r) => r.json()),
      fetch('/api/challenges?view=leaderboard').then((r) => r.json()),
    ]).then(([progress, lb]) => {
      setData(progress)
      setLeaderboard(lb.leaderboard ?? [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const challenges: ChallengeItem[]   = data?.challenges     ?? []
  const recentPoints: PointEvent[]    = data?.recentPoints   ?? []
  const badges: Badge[]               = data?.badges         ?? []
  const streaks: Streak[]             = data?.streaks        ?? []
  const totalPoints: number           = data?.totalPoints    ?? 0
  const completed = challenges.filter((c) => c.completed).length
  const pending   = challenges.filter((c) => !c.completed).length
  const myRank    = leaderboard.findIndex((l) => l.userId === data?.userId) + 1

  return (
    <div className="space-y-6">
      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Points',    value: totalPoints.toLocaleString(), icon: <Trophy className="h-5 w-5 text-yellow-500" />, color: 'text-yellow-600' },
          { label: 'Challenges Done', value: completed,                    icon: <CheckCircle className="h-5 w-5 text-green-500" />, color: 'text-green-600' },
          { label: 'Badges',          value: badges.length,                icon: <Medal className="h-5 w-5 text-purple-500" />,  color: 'text-purple-600' },
          { label: 'Team Rank',        value: myRank > 0 ? `#${myRank}` : '—', icon: <TrendingUp className="h-5 w-5 text-blue-500" />, color: 'text-blue-600' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-4 space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">{s.icon}<span className="text-xs">{s.label}</span></div>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Active streaks */}
      {streaks.length > 0 && (
        <div className="rounded-xl border bg-card p-4">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Zap className="h-4 w-4 text-orange-500" /> Active Streaks
          </h3>
          <div className="flex flex-wrap gap-3">
            {streaks.map((s) => (
              <div key={s.id} className="flex items-center gap-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg px-3 py-2">
                <span className="text-xl">🔥</span>
                <div>
                  <p className="text-xs font-semibold capitalize">{s.type.replace(/_/g, ' ')}</p>
                  <p className="text-[10px] text-muted-foreground">{s.current} day streak · Best: {s.longest}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-muted rounded-lg p-1 w-fit">
        {([
          { key: 'challenges',  label: `Challenges (${pending} left)` },
          { key: 'leaderboard', label: 'Leaderboard' },
          { key: 'history',     label: 'History' },
        ] as const).map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`text-xs px-3 py-1.5 rounded-md transition-colors ${
              tab === t.key ? 'bg-background shadow text-foreground' : 'text-muted-foreground'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Challenges tab */}
      {tab === 'challenges' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {challenges.map((c) => (
            <div key={c.id} className={`rounded-xl border bg-card p-4 space-y-2 ${c.completed ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span>{TYPE_ICON[c.type] ?? '🎯'}</span>
                    <h3 className="font-semibold text-sm">{c.name}</h3>
                    {c.completed && <CheckCircle className="h-3.5 w-3.5 text-green-500" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>
                  {c.periodDays && <p className="text-[10px] text-muted-foreground mt-0.5">Rolling {c.periodDays}-day window</p>}
                </div>
                <div className="flex-shrink-0 text-right">
                  <p className="text-sm font-bold text-yellow-600">+{c.points}</p>
                  <p className="text-[10px] text-muted-foreground">pts</p>
                </div>
              </div>
              {c.completed
                ? <div className="text-xs text-green-600 font-medium flex items-center gap-1"><Star className="h-3 w-3 fill-green-500" /> Completed!</div>
                : <ProgressBar pct={0} />}
            </div>
          ))}
        </div>
      )}

      {/* Leaderboard tab */}
      {tab === 'leaderboard' && (
        <div className="rounded-xl border bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Rank</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Name</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">Points</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">Badges</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((l) => (
                <tr key={l.userId} className="border-b last:border-0 hover:bg-muted/20">
                  <td className="px-4 py-3 font-bold">
                    {l.rank === 1 ? '🥇' : l.rank === 2 ? '🥈' : l.rank === 3 ? '🥉' : `#${l.rank}`}
                  </td>
                  <td className="px-4 py-3 font-medium">{l.name}</td>
                  <td className="px-4 py-3 text-right font-bold text-yellow-600">{l.totalPoints.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{l.badgeCount}</td>
                </tr>
              ))}
              {leaderboard.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground text-xs">No data yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* History tab */}
      {tab === 'history' && (
        <div className="rounded-xl border bg-card divide-y">
          {recentPoints.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">No point history yet</p>
          )}
          {recentPoints.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-medium">{p.meta ?? p.action.replace('challenge:', '')}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(p.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <span className="text-sm font-bold text-yellow-600">+{p.points}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
