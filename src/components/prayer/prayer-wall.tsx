'use client'

/**
 * PrayerWall
 *
 * Displays approved prayer requests in a masonry-style card grid.
 * Staff can approve pending requests, mark requests as answered,
 * and log their own prayer for each request.
 *
 * Props:
 *   mode  — 'wall' (all members) | 'moderation' (pending only, staff)
 *   convertId — narrow to a single convert's requests
 */

import { useState, useEffect, useCallback } from 'react'
import { Heart, CheckCircle, Plus, Loader2, X, Shield } from 'lucide-react'

interface PrayerRequest {
  id:            string
  title:         string
  body:          string
  category:      string
  isAnonymous:   boolean
  isAnswered:    boolean
  isApproved:    boolean
  prayerCount:   number
  visibility:    string
  displayName:   string
  answeredNote:  string | null
  createdAt:     string
}

const CATEGORY_COLORS: Record<string, string> = {
  general:       'bg-gray-100 text-gray-600',
  healing:       'bg-red-100 text-red-600',
  provision:     'bg-yellow-100 text-yellow-700',
  guidance:      'bg-blue-100 text-blue-700',
  relationships: 'bg-pink-100 text-pink-700',
  salvation:     'bg-purple-100 text-purple-700',
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const d    = Math.floor(diff / 86400000)
  if (d === 0) return 'Today'
  if (d === 1) return 'Yesterday'
  if (d <  7)  return `${d}d ago`
  return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' })
}

// ── Submit Request Modal ───────────────────────────────────────────────────────
function SubmitModal({ convertId, onClose, onSubmitted }: {
  convertId?: string
  onClose:    () => void
  onSubmitted: () => void
}) {
  const [form, setForm]   = useState({ title: '', body: '', category: 'general', isAnonymous: false })
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError('')
    try {
      const res = await fetch('/api/prayer', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, convertId }),
      })
      if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Failed'); return }
      onSubmitted()
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-background rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Heart className="h-4 w-4 text-pink-500" /> New Prayer Request
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Title *</label>
            <input required value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
              className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary"
              placeholder="Prayer for healing…" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Details *</label>
            <textarea required value={form.body} onChange={(e) => setForm(f => ({ ...f, body: e.target.value }))}
              rows={4} className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary resize-none"
              placeholder="Share your prayer request…" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Category</label>
            <select value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
              className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background">
              {Object.keys(CATEGORY_COLORS).map(c => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="anon" checked={form.isAnonymous}
              onChange={(e) => setForm(f => ({ ...f, isAnonymous: e.target.checked }))}
              className="h-4 w-4 rounded border" />
            <label htmlFor="anon" className="text-sm">Submit anonymously</label>
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm border rounded-lg hover:bg-muted">Cancel</button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Prayer Card ────────────────────────────────────────────────────────────────
function PrayerCard({
  req, modMode, onPray, onApprove, onMarkAnswered,
}: {
  req:           PrayerRequest
  modMode:       boolean
  onPray:        (id: string) => void
  onApprove:     (id: string) => void
  onMarkAnswered:(id: string) => void
}) {
  return (
    <div className={`rounded-xl border bg-card p-4 space-y-3 ${req.isAnswered ? 'opacity-70' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize ${CATEGORY_COLORS[req.category] ?? 'bg-muted'}`}>
              {req.category}
            </span>
            {req.isAnswered && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-100 text-green-700">Answered ✓</span>
            )}
            {modMode && !req.isApproved && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Pending</span>
            )}
          </div>
          <h3 className="font-semibold text-sm mt-2 leading-snug">{req.title}</h3>
        </div>
      </div>

      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">{req.body}</p>

      {req.answeredNote && (
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 text-xs text-green-700 dark:text-green-300">
          <strong>Answered:</strong> {req.answeredNote}
        </div>
      )}

      <div className="flex items-center justify-between pt-1">
        <div className="text-[10px] text-muted-foreground">
          {req.displayName} · {timeAgo(req.createdAt)}
        </div>

        <div className="flex items-center gap-1.5">
          {modMode && !req.isApproved && (
            <button onClick={() => onApprove(req.id)}
              className="text-xs px-2.5 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1">
              <Shield className="h-3 w-3" /> Approve
            </button>
          )}
          {req.isApproved && !req.isAnswered && (
            <button onClick={() => onMarkAnswered(req.id)}
              className="text-xs px-2.5 py-1 rounded-lg border hover:bg-muted flex items-center gap-1">
              <CheckCircle className="h-3 w-3" /> Answered
            </button>
          )}
          <button onClick={() => onPray(req.id)}
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-pink-50 text-pink-600 dark:bg-pink-900/20 dark:text-pink-300 hover:bg-pink-100 dark:hover:bg-pink-900/40 transition-colors">
            <Heart className="h-3 w-3" />
            {req.prayerCount}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function PrayerWall({
  mode      = 'wall',
  convertId,
}: {
  mode?:      'wall' | 'moderation'
  convertId?: string
}) {
  const [requests, setRequests] = useState<PrayerRequest[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [category, setCategory] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (mode === 'moderation') params.set('pending', '1')
    if (convertId)             params.set('convertId', convertId)
    const res = await fetch(`/api/prayer?${params}`)
    const d   = await res.json()
    setRequests(d.requests ?? [])
    setLoading(false)
  }, [mode, convertId])

  useEffect(() => { load() }, [load])

  async function pray(id: string) {
    await fetch(`/api/prayer/${id}`, { method: 'POST' })
    setRequests((prev) => prev.map((r) =>
      r.id === id ? { ...r, prayerCount: r.prayerCount + 1 } : r
    ))
  }

  async function approve(id: string) {
    await fetch(`/api/prayer/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isApproved: true }),
    })
    setRequests((prev) => prev.filter((r) => r.id !== id))
  }

  async function markAnswered(id: string) {
    const note = prompt('Optional: add an answer note')
    await fetch(`/api/prayer/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAnswered: true, answeredNote: note ?? '' }),
    })
    setRequests((prev) => prev.map((r) =>
      r.id === id ? { ...r, isAnswered: true, answeredNote: note ?? null } : r
    ))
  }

  const categories = ['all', ...Array.from(new Set(requests.map((r) => r.category)))]
  const filtered   = category === 'all' ? requests : requests.filter((r) => r.category === category)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-pink-500" />
          <h2 className="font-bold text-base">
            {mode === 'moderation' ? 'Prayer Moderation' : 'Prayer Wall'}
          </h2>
          <span className="text-xs text-muted-foreground">({filtered.length})</span>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 text-sm px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Add Request
        </button>
      </div>

      {/* Category filter */}
      <div className="flex gap-1.5 flex-wrap">
        {categories.map((c) => (
          <button key={c} onClick={() => setCategory(c)}
            className={`text-xs px-3 py-1 rounded-full capitalize transition-colors ${
              category === c
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            }`}>
            {c}
          </button>
        ))}
      </div>

      {/* Cards */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          <Heart className="h-10 w-10 mx-auto mb-2 opacity-20" />
          {mode === 'moderation' ? 'No pending requests' : 'No prayer requests yet'}
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {filtered.map((req) => (
            <div key={req.id} className="break-inside-avoid">
              <PrayerCard
                req={req}
                modMode={mode === 'moderation'}
                onPray={pray}
                onApprove={approve}
                onMarkAnswered={markAnswered}
              />
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <SubmitModal
          convertId={convertId}
          onClose={() => setShowForm(false)}
          onSubmitted={() => { setShowForm(false); load() }}
        />
      )}
    </div>
  )
}
