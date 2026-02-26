'use client'

/**
 * EventManagement
 *
 * Full-featured mass-event manager:
 *   - Lists upcoming / past events in a card grid
 *   - Create event modal (form)
 *   - Event detail drawer with RSVP list + check-in
 *   - Quick stat chips (capacity, checked-in %, type badge)
 */

import { useState, useEffect, useCallback } from 'react'
import {
  Calendar, MapPin, Users, Plus, ChevronRight,
  CheckCircle, XCircle, Clock, Loader2, X, RefreshCw,
} from 'lucide-react'

interface MassEvent {
  id:          string
  title:       string
  eventType:   string
  venue:       string | null
  address:     string | null
  startAt:     string
  endAt:       string | null
  capacity:    number | null
  status:      string
  rsvpCount:   number
  isPublic:    boolean
  description: string | null
}

interface EventRsvp {
  id:          string
  status:      string
  checkedInAt: string | null
  guestName:   string | null
  convert: {
    id: string; firstName: string; lastName: string
    healthScore: number; stage: string
  } | null
}

const STATUS_COLORS: Record<string, string> = {
  upcoming:  'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  ongoing:   'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  completed: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
  cancelled: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300',
}

const TYPE_LABELS: Record<string, string> = {
  outreach:        'Outreach',
  crusade:         'Crusade',
  concert:         'Concert',
  special_service: 'Special Service',
  conference:      'Conference',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], {
    weekday: 'short', month: 'short', day: 'numeric',
    year:    'numeric', hour: '2-digit', minute: '2-digit',
  })
}

// ── Create Event Form ──────────────────────────────────────────────────────────
function CreateEventModal({ onClose, onCreated }: {
  onClose: () => void
  onCreated: (e: MassEvent) => void
}) {
  const [form, setForm] = useState({
    title: '', eventType: 'outreach', venue: '', address: '',
    startAt: '', endAt: '', capacity: '', description: '', isPublic: true,
  })
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError('')
    try {
      const body: any = {
        title:     form.title,
        eventType: form.eventType,
        startAt:   form.startAt,
        isPublic:  form.isPublic,
      }
      if (form.venue)       body.venue       = form.venue
      if (form.address)     body.address     = form.address
      if (form.endAt)       body.endAt       = form.endAt
      if (form.capacity)    body.capacity    = parseInt(form.capacity)
      if (form.description) body.description = form.description

      const res = await fetch('/api/events', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const d = await res.json()
        setError(d.error ?? 'Failed to create')
        return
      }
      const { event } = await res.json()
      onCreated(event)
    } finally { setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-background rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="font-bold text-base">New Event</h2>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div>
            <label className="text-xs font-medium text-muted-foreground">Title *</label>
            <input required value={form.title} onChange={(e) => set('title', e.target.value)}
              className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary"
              placeholder="Easter Crusade 2026" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Type</label>
              <select value={form.eventType} onChange={(e) => set('eventType', e.target.value)}
                className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background">
                {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Capacity</label>
              <input type="number" value={form.capacity} onChange={(e) => set('capacity', e.target.value)}
                className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary"
                placeholder="Unlimited" min="1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Start *</label>
              <input required type="datetime-local" value={form.startAt} onChange={(e) => set('startAt', e.target.value)}
                className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">End</label>
              <input type="datetime-local" value={form.endAt} onChange={(e) => set('endAt', e.target.value)}
                className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Venue</label>
            <input value={form.venue} onChange={(e) => set('venue', e.target.value)}
              className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary"
              placeholder="City Arena" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Address</label>
            <input value={form.address} onChange={(e) => set('address', e.target.value)}
              className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary"
              placeholder="123 Main St, City" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Description</label>
            <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={2}
              className="mt-1 w-full text-sm border rounded-lg px-3 py-2 bg-background outline-none focus:ring-1 focus:ring-primary resize-none" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="pub" checked={form.isPublic} onChange={(e) => set('isPublic', e.target.checked)}
              className="h-4 w-4 rounded border" />
            <label htmlFor="pub" className="text-sm">Public event (visible on self-service portal)</label>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 text-sm border rounded-lg hover:bg-muted">Cancel</button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create Event
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Event Detail Drawer ────────────────────────────────────────────────────────
function EventDrawer({ event, onClose }: { event: MassEvent; onClose: () => void }) {
  const [rsvps,    setRsvps]    = useState<EventRsvp[]>([])
  const [loading,  setLoading]  = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const res  = await fetch(`/api/events/${event.id}/rsvp`)
    const data = await res.json()
    setRsvps(data.rsvps ?? [])
    setLoading(false)
  }, [event.id])

  useEffect(() => { load() }, [load])

  async function checkIn(rsvpId: string) {
    setUpdating(rsvpId)
    await fetch(`/api/events/${event.id}/rsvp`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rsvpId, status: 'attended' }),
    })
    setRsvps((prev) => prev.map((r) =>
      r.id === rsvpId ? { ...r, status: 'attended', checkedInAt: new Date().toISOString() } : r
    ))
    setUpdating(null)
  }

  const attended   = rsvps.filter((r) => r.status === 'attended').length
  const registered = rsvps.filter((r) => r.status === 'registered').length

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <div className="w-full max-w-md bg-background shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b flex items-start justify-between">
          <div>
            <h2 className="font-bold text-base">{event.title}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{formatDate(event.startAt)}</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded mt-0.5">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 px-5 py-3 border-b text-center">
          <div>
            <p className="text-lg font-bold text-green-600">{attended}</p>
            <p className="text-[10px] text-muted-foreground">Attended</p>
          </div>
          <div>
            <p className="text-lg font-bold text-blue-600">{registered}</p>
            <p className="text-[10px] text-muted-foreground">Registered</p>
          </div>
          <div>
            <p className="text-lg font-bold">{rsvps.length}</p>
            <p className="text-[10px] text-muted-foreground">Total RSVPs</p>
          </div>
        </div>

        {/* RSVP list */}
        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="flex justify-center py-10">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          )}
          {!loading && rsvps.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-10">No RSVPs yet</p>
          )}
          {rsvps.map((r) => {
            const name = r.convert
              ? `${r.convert.firstName} ${r.convert.lastName}`
              : (r.guestName ?? 'Guest')
            return (
              <div key={r.id} className="flex items-center gap-3 px-5 py-3 border-b hover:bg-muted/30">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{name}</p>
                  {r.convert && (
                    <p className="text-xs text-muted-foreground capitalize">
                      {r.convert.stage.replace(/_/g, ' ')} · HS {r.convert.healthScore}
                    </p>
                  )}
                  {r.checkedInAt && (
                    <p className="text-[10px] text-green-600">
                      Checked in {new Date(r.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>
                {r.status === 'attended' ? (
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                ) : r.status === 'cancelled' ? (
                  <XCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
                ) : (
                  <button
                    onClick={() => checkIn(r.id)}
                    disabled={updating === r.id}
                    className="flex-shrink-0 text-xs px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 flex items-center gap-1"
                  >
                    {updating === r.id
                      ? <Loader2 className="h-3 w-3 animate-spin" />
                      : <CheckCircle className="h-3 w-3" />}
                    Check In
                  </button>
                )}
              </div>
            )
          })}
        </div>

        <div className="p-4 border-t">
          <button onClick={load} className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────────
export function EventManagement() {
  const [events,   setEvents]   = useState<MassEvent[]>([])
  const [loading,  setLoading]  = useState(true)
  const [filter,   setFilter]   = useState<'upcoming' | 'completed' | 'all'>('upcoming')
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState<MassEvent | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const qs  = filter !== 'all' ? `?status=${filter}` : ''
    const res = await fetch(`/api/events${qs}`)
    const d   = await res.json()
    setEvents(d.events ?? [])
    setLoading(false)
  }, [filter])

  useEffect(() => { load() }, [load])

  const tabs: { key: 'upcoming' | 'completed' | 'all'; label: string }[] = [
    { key: 'upcoming',  label: 'Upcoming'  },
    { key: 'completed', label: 'Past'      },
    { key: 'all',       label: 'All'       },
  ]

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setFilter(t.key)}
              className={`text-xs px-3 py-1.5 rounded-md transition-colors ${
                filter === t.key ? 'bg-background shadow text-foreground' : 'text-muted-foreground'
              }`}>
              {t.label}
            </button>
          ))}
        </div>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 text-sm px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
          <Plus className="h-4 w-4" /> New Event
        </button>
      </div>

      {/* Event grid */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          <Calendar className="h-10 w-10 mx-auto mb-2 opacity-30" />
          No events found
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => {
            const pct = ev.capacity ? Math.min(100, Math.round((ev.rsvpCount / ev.capacity) * 100)) : null
            return (
              <button key={ev.id} onClick={() => setSelected(ev)} className="text-left">
                <div className="rounded-xl border bg-card p-4 hover:shadow-md transition-shadow space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-sm leading-snug">{ev.title}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${STATUS_COLORS[ev.status] ?? 'bg-muted'}`}>
                      {ev.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3" />
                      {formatDate(ev.startAt)}
                    </div>
                    {ev.venue && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3" />
                        {ev.venue}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3 w-3" />
                      {ev.rsvpCount} registered
                      {ev.capacity && ` / ${ev.capacity}`}
                    </div>
                  </div>

                  {pct !== null && (
                    <div>
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span>Capacity</span><span>{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full capitalize">
                      {TYPE_LABELS[ev.eventType] ?? ev.eventType}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {showForm && (
        <CreateEventModal
          onClose={() => setShowForm(false)}
          onCreated={(e) => { setEvents((prev) => [e as any, ...prev]); setShowForm(false) }}
        />
      )}

      {selected && (
        <EventDrawer event={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
