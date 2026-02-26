'use client'

/**
 * TestimonyBoard
 *
 * Displays testimonies in a Pinterest-style grid.
 * Staff can submit, approve, feature, and moderate testimonies.
 *
 * Props:
 *   mode      — 'board' (approved view) | 'moderation' (pending)
 *   convertId — scope to a single convert
 */

import { useState, useEffect, useCallback } from 'react'
import { Star, Plus, Loader2, X, Film, Eye, CheckCircle, Sparkles } from 'lucide-react'

interface Testimony {
  id:           string
  title:        string
  body:         string
  category:     string
  isAnonymous:  boolean
  isFeatured:   boolean
  isApproved:   boolean
  displayName:  string
  mediaUrl:     string | null
  mediaType:    string | null
  views:        number
  createdAt:    string
}

const CATEGORY_COLORS: Record<string, string> = {
  salvation:    'bg-purple-100 text-purple-700',
  healing:      'bg-red-100 text-red-600',
  provision:    'bg-yellow-100 text-yellow-700',
  deliverance:  'bg-orange-100 text-orange-700',
  relationship: 'bg-pink-100 text-pink-700',
  other:        'bg-gray-100 text-gray-600',
}

function timeAgo(iso: string): string {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (d === 0) return 'Today'
  if (d === 1) return 'Yesterday'
  if (d < 30)  return `${d}d ago`
  return new Date(iso).toLocaleDateString([], { month: 'short', year: 'numeric' })
}

// ── Submit Form ────────────────────────────────────────────────────────────────
function SubmitModal({ convertId, onClose, onDone }: {
  convertId?: string
  onClose:    () => void
  onDone:     () => void
}) {
  const [form, setForm]     = useState({ title: '', body: '', category: 'salvation', isAnonymous: false, mediaUrl: '' })
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError('')
    try {
      const payload: any = { title: form.title, body: form.body, category: form.category, isAnonymous: form.isAnonymous }
      if (form.mediaUrl) { payload.mediaUrl = form.mediaUrl; payload.mediaType = 'video' }
      if (convertId) payload.convertId = convertId
      const res = await fetch('/api/testimonies', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Error'); return }
      onDone()
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-background rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-yellow-500" /> Share Testimony
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Title *</label>
            <input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary"
              placeholder="God healed me from…" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Your Testimony *</label>
            <textarea required value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
              rows={5} className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary resize-none"
              placeholder="Share what God has done in your life…" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background">
              {Object.keys(CATEGORY_COLORS).map(c => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Video URL (optional)</label>
            <input value={form.mediaUrl} onChange={e => setForm(f => ({ ...f, mediaUrl: e.target.value }))}
              className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary"
              placeholder="https://youtube.com/…" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="anon2" checked={form.isAnonymous}
              onChange={e => setForm(f => ({ ...f, isAnonymous: e.target.checked }))}
              className="h-4 w-4 rounded border" />
            <label htmlFor="anon2" className="text-sm">Submit anonymously</label>
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm border rounded-lg hover:bg-muted">Cancel</button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Testimony Card ─────────────────────────────────────────────────────────────
function TestimonyCard({
  t, modMode, onApprove, onFeature,
}: {
  t:         Testimony
  modMode:   boolean
  onApprove: (id: string) => void
  onFeature: (id: string, v: boolean) => void
}) {
  return (
    <div className={`rounded-xl border bg-card p-4 space-y-3 break-inside-avoid ${t.isFeatured ? 'ring-2 ring-yellow-400' : ''}`}>
      {t.isFeatured && (
        <div className="flex items-center gap-1 text-yellow-600 text-[10px] font-semibold">
          <Star className="h-3 w-3 fill-yellow-500" /> Featured
        </div>
      )}
      <div className="flex items-start gap-2">
        <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize flex-shrink-0 ${CATEGORY_COLORS[t.category] ?? 'bg-muted'}`}>
          {t.category}
        </span>
        {modMode && !t.isApproved && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 flex-shrink-0">Pending</span>
        )}
      </div>

      <h3 className="font-bold text-sm leading-snug">{t.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-5">{t.body}</p>

      {t.mediaUrl && (
        <a href={t.mediaUrl} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline">
          <Film className="h-3.5 w-3.5" /> Watch video
        </a>
      )}

      <div className="flex items-center justify-between pt-1">
        <div className="text-[10px] text-muted-foreground space-y-0.5">
          <p className="font-medium">{t.displayName}</p>
          <p>{timeAgo(t.createdAt)}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Eye className="h-3 w-3" /> {t.views}
          </span>
          {modMode && !t.isApproved && (
            <button onClick={() => onApprove(t.id)}
              className="text-xs px-2.5 py-1 rounded-lg bg-green-600 text-white hover:bg-green-700 flex items-center gap-1">
              <CheckCircle className="h-3 w-3" /> Approve
            </button>
          )}
          {t.isApproved && (
            <button onClick={() => onFeature(t.id, !t.isFeatured)}
              className={`text-xs px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                t.isFeatured ? 'bg-yellow-50 text-yellow-700 border-yellow-300' : 'hover:bg-muted'
              }`}>
              <Star className={`h-3 w-3 ${t.isFeatured ? 'fill-yellow-500' : ''}`} />
              {t.isFeatured ? 'Unfeature' : 'Feature'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function TestimonyBoard({
  mode      = 'board',
  convertId,
}: {
  mode?:      'board' | 'moderation'
  convertId?: string
}) {
  const [testimonies, setTestimonies] = useState<Testimony[]>([])
  const [loading,     setLoading]     = useState(true)
  const [showForm,    setShowForm]    = useState(false)
  const [category,    setCategory]    = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (mode === 'moderation') params.set('pending', '1')
    if (convertId)             params.set('convertId', convertId)
    const res = await fetch(`/api/testimonies?${params}`)
    const d   = await res.json()
    setTestimonies(d.testimonies ?? [])
    setLoading(false)
  }, [mode, convertId])

  useEffect(() => { load() }, [load])

  async function approve(id: string) {
    await fetch(`/api/testimonies/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isApproved: true }),
    })
    setTestimonies((prev) => prev.filter((t) => t.id !== id))
  }

  async function feature(id: string, value: boolean) {
    await fetch(`/api/testimonies/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isFeatured: value }),
    })
    setTestimonies((prev) => prev.map((t) => t.id === id ? { ...t, isFeatured: value } : t))
  }

  const categories = ['all', ...Array.from(new Set(testimonies.map((t) => t.category)))]
  const filtered   = category === 'all' ? testimonies : testimonies.filter((t) => t.category === category)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-yellow-500" />
          <h2 className="font-bold text-base">
            {mode === 'moderation' ? 'Testimony Moderation' : 'Testimonies'}
          </h2>
          <span className="text-xs text-muted-foreground">({filtered.length})</span>
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 text-sm px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Share Testimony
        </button>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {categories.map((c) => (
          <button key={c} onClick={() => setCategory(c)}
            className={`text-xs px-3 py-1 rounded-full capitalize transition-colors ${
              category === c ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            }`}>
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          <Sparkles className="h-10 w-10 mx-auto mb-2 opacity-20" />
          {mode === 'moderation' ? 'No testimonies pending approval' : 'No testimonies yet'}
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
          {filtered.map((t) => (
            <TestimonyCard key={t.id} t={t} modMode={mode === 'moderation'}
              onApprove={approve} onFeature={feature} />
          ))}
        </div>
      )}

      {showForm && (
        <SubmitModal convertId={convertId} onClose={() => setShowForm(false)} onDone={() => { setShowForm(false); load() }} />
      )}
    </div>
  )
}
