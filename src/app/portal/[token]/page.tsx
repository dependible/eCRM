'use client'

/**
 * /portal/[token]  — Convert Self-Service Portal
 *
 * A public (no login required) page converts can access via a personal link.
 * Shows their spiritual journey, attendance history, milestones, and pending tasks.
 * Also allows them to update their contact info.
 */

import { useState, useEffect } from 'react'
import { use } from 'react'
import {
  CheckCircle2, Clock, Heart, Users, Star,
  Phone, Mail, MapPin, ChevronRight, Loader2,
} from 'lucide-react'

interface Convert {
  id:          string
  firstName:   string
  lastName:    string
  photo:       string | null
  stage:       string
  healthScore: number
  phone:       string | null
  email:       string | null
  address:     string | null
  createdAt:   string
  convertMilestones: {
    completedAt: string
    milestone: { name: string; category: string }
  }[]
  attendance: {
    present: boolean
    createdAt: string
    service: { date: string; title: string | null } | null
  }[]
  tasks: { id: string; title: string; dueDate: string | null; priority: string }[]
}

const STAGE_STEPS = [
  'New', 'In Follow-up', 'In Classes', 'In Department',
  'In Fellowship', 'Established',
]

function StageProgress({ stage }: { stage: string }) {
  const normalized = stage.replace(/_/g, ' ').toLowerCase()
  const idx = STAGE_STEPS.findIndex((s) => s.toLowerCase() === normalized)
  const current = idx >= 0 ? idx : 0

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">Your Journey</p>
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {STAGE_STEPS.map((step, i) => (
          <div key={step} className="flex items-center gap-1 flex-shrink-0">
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
              i < current  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
              i === current ? 'bg-primary text-primary-foreground' :
              'bg-muted text-muted-foreground'
            }`}>
              {i <= current ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
              {step}
            </div>
            {i < STAGE_STEPS.length - 1 && (
              <ChevronRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function PortalPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const [convert, setConvert]   = useState<Convert | null>(null)
  const [loading, setLoading]   = useState(true)
  const [error,   setError]     = useState<string | null>(null)
  const [editing, setEditing]   = useState(false)
  const [phone,   setPhone]     = useState('')
  const [email,   setEmail]     = useState('')
  const [saving,  setSaving]    = useState(false)
  const [saved,   setSaved]     = useState(false)

  useEffect(() => {
    fetch(`/api/portal?token=${encodeURIComponent(token)}`)
      .then((r) => {
        if (!r.ok) throw new Error('Invalid or expired link')
        return r.json()
      })
      .then((data) => {
        setConvert(data.convert)
        setPhone(data.convert.phone ?? '')
        setEmail(data.convert.email ?? '')
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [token])

  async function saveContact() {
    if (!convert) return
    setSaving(true)
    try {
      await fetch(`/api/portal/update?token=${encodeURIComponent(token)}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ phone, email }),
      })
      setConvert((c) => c ? { ...c, phone, email } : c)
      setSaved(true)
      setEditing(false)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
        <Loader2 className="h-10 w-10 animate-spin text-violet-500" />
      </div>
    )
  }

  if (error || !convert) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-violet-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-6 text-center">
        <Heart className="h-16 w-16 text-red-300 mb-4" />
        <h1 className="text-xl font-bold mb-2">Link Expired or Invalid</h1>
        <p className="text-muted-foreground text-sm">Please ask your pastor or follow-up worker for a new link.</p>
      </div>
    )
  }

  const attendanceRate = convert.attendance.length
    ? Math.round((convert.attendance.filter((a) => a.present).length / convert.attendance.length) * 100)
    : null

  const daysInChurch = Math.floor(
    (Date.now() - new Date(convert.createdAt).getTime()) / 86400000
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="max-w-lg mx-auto space-y-4 pb-10">

        {/* Hero card */}
        <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 p-6 text-white shadow-xl">
          <div className="flex items-center gap-4">
            {convert.photo ? (
              <img src={convert.photo} alt={convert.firstName} className="w-16 h-16 rounded-full object-cover border-2 border-white/30" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                <Users className="h-8 w-8 text-white/70" />
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold">{convert.firstName} {convert.lastName}</h1>
              <p className="text-violet-200 text-sm capitalize">{convert.stage.replace(/_/g, ' ')}</p>
              <p className="text-violet-300 text-xs">{daysInChurch} days in fellowship</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-5">
            <div className="bg-white/15 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold">{convert.healthScore}</p>
              <p className="text-xs text-violet-200 mt-0.5">Health Score</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold">{convert.convertMilestones.length}</p>
              <p className="text-xs text-violet-200 mt-0.5">Milestones</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold">{attendanceRate ?? '—'}{attendanceRate !== null ? '%' : ''}</p>
              <p className="text-xs text-violet-200 mt-0.5">Attendance</p>
            </div>
          </div>
        </div>

        {/* Stage journey */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm border border-border">
          <StageProgress stage={convert.stage} />
        </div>

        {/* Milestones */}
        {convert.convertMilestones.length > 0 && (
          <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm border border-border">
            <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-500" /> Milestones Achieved
            </h2>
            <div className="space-y-2">
              {convert.convertMilestones.map((m, i) => (
                <div key={i} className="flex items-center gap-3">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{m.milestone.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{m.milestone.category} · {new Date(m.completedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent attendance */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm border border-border">
          <h2 className="font-semibold text-sm mb-3">Recent Attendance</h2>
          <div className="flex gap-2 flex-wrap">
            {convert.attendance.slice(0, 10).map((a, i) => (
              <div
                key={i}
                title={a.service?.title || new Date(a.createdAt).toLocaleDateString()}
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                  a.present ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-500'
                }`}
              >
                {a.present ? '✓' : '✗'}
              </div>
            ))}
            {convert.attendance.length === 0 && (
              <p className="text-sm text-muted-foreground">No attendance records yet.</p>
            )}
          </div>
        </div>

        {/* Contact info */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 p-4 shadow-sm border border-border">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-sm">Your Contact Info</h2>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="text-xs text-primary hover:underline"
              >
                Edit
              </button>
            )}
          </div>

          {editing ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full mt-1 text-sm border rounded-lg px-3 py-2 bg-background"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full mt-1 text-sm border rounded-lg px-3 py-2 bg-background"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditing(false)}
                  className="flex-1 text-sm border rounded-lg py-2 hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={saveContact}
                  disabled={saving}
                  className="flex-1 text-sm bg-primary text-primary-foreground rounded-lg py-2 flex items-center justify-center gap-1"
                >
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  Save
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-3.5 w-3.5" />
                <span>{convert.phone || 'Not set'}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                <span>{convert.email || 'Not set'}</span>
              </div>
              {convert.address && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{convert.address}</span>
                </div>
              )}
            </div>
          )}

          {saved && (
            <p className="text-xs text-emerald-600 mt-2 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Contact info updated!
            </p>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Powered by Dependify · Your data is private and secure
        </p>
      </div>
    </div>
  )
}
