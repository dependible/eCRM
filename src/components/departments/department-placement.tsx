'use client'

/**
 * DepartmentPlacement — modal/card for placing a convert in a department.
 * Shows available departments with capacity bars, lets user pick role + notes.
 */

import { useState, useEffect } from 'react'
import { Building2, Users, CheckCircle2, Loader2, X } from 'lucide-react'

interface Department {
  id:          string
  name:        string
  description: string | null
  capacity:    number | null
  _count:      { members: number }
  leader:      { name: string } | null
}

interface DepartmentPlacementProps {
  convertId:   string
  convertName: string
  currentDeptId?: string | null
  onPlaced?:   (deptId: string | null) => void
  onClose?:    () => void
}

export function DepartmentPlacement({
  convertId,
  convertName,
  currentDeptId,
  onPlaced,
  onClose,
}: DepartmentPlacementProps) {
  const [departments, setDepartments]   = useState<Department[]>([])
  const [selected,    setSelected]      = useState<string | null>(currentDeptId ?? null)
  const [role,        setRole]          = useState('')
  const [notes,       setNotes]         = useState('')
  const [loading,     setLoading]       = useState(true)
  const [saving,      setSaving]        = useState(false)
  const [success,     setSuccess]       = useState(false)

  useEffect(() => {
    fetch('/api/departments')
      .then((r) => r.json())
      .then((d) => setDepartments(d.departments ?? []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  async function save() {
    setSaving(true)
    try {
      const res = await fetch('/api/departments/placement', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ convertId, departmentId: selected, role: role || undefined, notes: notes || undefined }),
      })
      if (res.ok) {
        setSuccess(true)
        onPlaced?.(selected)
        setTimeout(() => { setSuccess(false); onClose?.() }, 1500)
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold text-sm">Place {convertName} in Department</h3>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Department grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
        {/* None option */}
        <button
          onClick={() => setSelected(null)}
          className={`rounded-lg border p-3 text-left transition-colors ${
            selected === null
              ? 'border-primary bg-primary/5'
              : 'border-border hover:bg-muted/50'
          }`}
        >
          <p className="text-sm font-medium">No Department</p>
          <p className="text-xs text-muted-foreground">Remove from current dept</p>
        </button>

        {departments.map((dept) => {
          const isFull    = dept.capacity !== null && dept._count.members >= dept.capacity
          const fillPct   = dept.capacity ? Math.round((dept._count.members / dept.capacity) * 100) : null
          const isSelected = selected === dept.id

          return (
            <button
              key={dept.id}
              onClick={() => !isFull && setSelected(dept.id)}
              disabled={isFull && !isSelected}
              className={`rounded-lg border p-3 text-left transition-colors ${
                isSelected
                  ? 'border-primary bg-primary/5'
                  : isFull
                  ? 'border-border opacity-50 cursor-not-allowed'
                  : 'border-border hover:bg-muted/50'
              }`}
            >
              <div className="flex items-start justify-between">
                <p className="text-sm font-medium">{dept.name}</p>
                {isSelected && <CheckCircle2 className="h-4 w-4 text-primary flex-shrink-0" />}
              </div>
              {dept.leader && (
                <p className="text-xs text-muted-foreground">Led by {dept.leader.name}</p>
              )}
              <div className="flex items-center gap-2 mt-2">
                <Users className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {dept._count.members}{dept.capacity ? `/${dept.capacity}` : ''} members
                </span>
              </div>
              {fillPct !== null && (
                <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full ${fillPct >= 90 ? 'bg-red-400' : fillPct >= 70 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                    style={{ width: `${Math.min(100, fillPct)}%` }}
                  />
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Role + notes */}
      {selected !== null && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Role (optional)</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Usher, Singer…"
              className="w-full mt-1 text-sm border rounded-lg px-3 py-1.5 bg-background"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Notes (optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any notes…"
              className="w-full mt-1 text-sm border rounded-lg px-3 py-1.5 bg-background"
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-1">
        {onClose && (
          <button
            onClick={onClose}
            className="text-sm px-4 py-2 rounded-lg border hover:bg-muted transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          onClick={save}
          disabled={saving || success || selected === currentDeptId}
          className="text-sm px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {success ? (
            <><CheckCircle2 className="h-4 w-4" /> Saved!</>
          ) : saving ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
          ) : (
            'Confirm Placement'
          )}
        </button>
      </div>
    </div>
  )
}
