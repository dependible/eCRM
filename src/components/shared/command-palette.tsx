'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Users, CheckSquare, Bell, BarChart2, Book, Settings,
  MessageSquare, Plus, Search, Zap, Home, Trophy,
  Phone, Heart, FileText, X,
} from 'lucide-react'

interface SearchResult {
  id: string
  type: 'convert' | 'task' | 'alert' | 'nav'
  title: string
  subtitle?: string
  icon: React.ReactNode
  action: () => void
}

const NAV_SHORTCUTS: SearchResult[] = [
  { id: 'nav-home',        type: 'nav', title: 'My Day',          subtitle: 'Go to My Day dashboard',  icon: <Home className="h-4 w-4" />, action: () => {} },
  { id: 'nav-converts',    type: 'nav', title: 'Converts',        subtitle: 'Manage converts',         icon: <Users className="h-4 w-4" />, action: () => {} },
  { id: 'nav-tasks',       type: 'nav', title: 'My Tasks',        subtitle: 'View task list',          icon: <CheckSquare className="h-4 w-4" />, action: () => {} },
  { id: 'nav-alerts',      type: 'nav', title: 'Alerts',          subtitle: 'View active alerts',      icon: <Bell className="h-4 w-4" />, action: () => {} },
  { id: 'nav-analytics',   type: 'nav', title: 'Analytics',       subtitle: 'Reports & analytics',     icon: <BarChart2 className="h-4 w-4" />, action: () => {} },
  { id: 'nav-sequences',   type: 'nav', title: 'Sequences',       subtitle: 'Automation sequences',    icon: <Zap className="h-4 w-4" />, action: () => {} },
  { id: 'nav-classes',     type: 'nav', title: 'Foundation Class',subtitle: 'Class management',        icon: <Book className="h-4 w-4" />, action: () => {} },
  { id: 'nav-comm',        type: 'nav', title: 'Communication',   subtitle: 'Send messages & calls',   icon: <MessageSquare className="h-4 w-4" />, action: () => {} },
  { id: 'nav-gamification',type: 'nav', title: 'Gamification',    subtitle: 'Leaderboard & badges',    icon: <Trophy className="h-4 w-4" />, action: () => {} },
  { id: 'nav-settings',    type: 'nav', title: 'Settings',        subtitle: 'App & account settings',  icon: <Settings className="h-4 w-4" />, action: () => {} },
  { id: 'nav-new-convert', type: 'nav', title: 'Add New Convert', subtitle: 'Create a convert record', icon: <Plus className="h-4 w-4" />, action: () => {} },
]

function highlightMatch(text: string, query: string) {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-yellow-200 text-yellow-900 rounded-sm px-0.5">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  )
}

interface CommandPaletteProps {
  onNavigate?: (tab: string, action?: string) => void
}

export function CommandPalette({ onNavigate }: CommandPaletteProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Assign actual actions with access to onNavigate closure
  const navItems: SearchResult[] = NAV_SHORTCUTS.map((item) => ({
    ...item,
    action: () => {
      const tabMap: Record<string, string> = {
        'nav-home': 'my-day',
        'nav-converts': 'converts',
        'nav-tasks': 'tasks',
        'nav-alerts': 'alerts',
        'nav-analytics': 'analytics',
        'nav-sequences': 'sequences',
        'nav-classes': 'classes',
        'nav-comm': 'communication',
        'nav-gamification': 'gamification',
        'nav-settings': 'settings',
        'nav-new-convert': 'converts',
      }
      const tab = tabMap[item.id]
      const action = item.id === 'nav-new-convert' ? 'new' : undefined
      onNavigate?.(tab ?? item.id, action)
      setOpen(false)
    },
  }))

  // Open/close with Cmd+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (open) {
      setQuery('')
      setResults(navItems)
      setActiveIndex(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const search = useCallback(
    async (q: string) => {
      if (!q.trim()) {
        setResults(navItems)
        setLoading(false)
        return
      }

      // Filter nav items first
      const filtered = navItems.filter(
        (item) =>
          item.title.toLowerCase().includes(q.toLowerCase()) ||
          (item.subtitle ?? '').toLowerCase().includes(q.toLowerCase())
      )

      setResults(filtered)
      setLoading(true)

      try {
        // Search converts
        const res = await fetch(
          `/api/converts?search=${encodeURIComponent(q)}&limit=5`
        )
        if (res.ok) {
          const data = await res.json()
          const convertResults: SearchResult[] = (
            data.converts || data || []
          ).map((c: any) => ({
            id: `convert-${c.id}`,
            type: 'convert' as const,
            title: `${c.firstName} ${c.lastName}`,
            subtitle: `${c.stage?.replace(/_/g, ' ')} • Health: ${c.healthScore}`,
            icon: <Users className="h-4 w-4 text-blue-500" />,
            action: () => {
              onNavigate?.('converts', c.id)
              setOpen(false)
            },
          }))
          setResults([...filtered, ...convertResults])
        }
      } catch {
        // Search failed — just show nav results
      } finally {
        setLoading(false)
      }
    },
    [onNavigate, navItems] // eslint-disable-line react-hooks/exhaustive-deps
  )

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const q = e.target.value
    setQuery(q)
    setActiveIndex(0)
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => search(q), 200)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[activeIndex]) {
      results[activeIndex].action()
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-background/80 hover:bg-muted text-sm text-muted-foreground transition-colors"
        aria-label="Open command palette"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Search…</span>
        <kbd className="hidden sm:inline text-xs bg-muted px-1.5 py-0.5 rounded border">
          ⌘K
        </kbd>
      </button>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
      onClick={() => setOpen(false)}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Panel */}
      <div
        className="relative w-full max-w-xl bg-background border rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-2 px-4 py-3 border-b">
          {loading ? (
            <div className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          ) : (
            <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          )}
          <input
            ref={inputRef}
            value={query}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Search converts, tasks, navigate…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            onClick={() => setOpen(false)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto py-1">
          {results.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No results for "{query}"
            </p>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.id}
                onClick={item.action}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                  idx === activeIndex ? 'bg-muted' : 'hover:bg-muted/50'
                }`}
              >
                <span className="flex-shrink-0 text-muted-foreground">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">
                    {highlightMatch(item.title, query)}
                  </p>
                  {item.subtitle && (
                    <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>
                  )}
                </div>
                {item.type === 'nav' && (
                  <span className="text-xs text-muted-foreground">Navigate</span>
                )}
                {item.type === 'convert' && (
                  <span className="text-xs text-blue-500">Convert</span>
                )}
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t px-4 py-2 flex items-center gap-4 text-xs text-muted-foreground bg-muted/30">
          <span className="flex items-center gap-1">
            <kbd className="border rounded px-1">↑↓</kbd> navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="border rounded px-1">↵</kbd> select
          </span>
          <span className="flex items-center gap-1">
            <kbd className="border rounded px-1">Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  )
}
