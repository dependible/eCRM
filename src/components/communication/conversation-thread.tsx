'use client'

/**
 * ConversationThread
 *
 * Unified inbox view that merges SMS, WhatsApp, Email, calls, and in-person
 * interactions into a single chronological chat-bubble timeline.
 *
 * Props:
 *   convertId — the convert to show the thread for
 *   maxHeight — optional CSS max-height (default '480px')
 */

import { useState, useEffect, useRef } from 'react'
import {
  MessageSquare, Phone, Mail, Users, Video,
  Send, Loader2, ChevronDown, SmilePlus,
} from 'lucide-react'

interface Interaction {
  id:        string
  channel:   string
  direction: 'inbound' | 'outbound'
  content:   string | null
  sentiment: number | null
  createdAt: string
  user: { id: string; name: string } | null
  duration?: number | null
}

interface ConversationThreadProps {
  convertId:   string
  convertName: string
  maxHeight?:  string
}

const CHANNEL_ICON: Record<string, React.ElementType> = {
  sms:       MessageSquare,
  whatsapp:  MessageSquare,
  email:     Mail,
  call:      Phone,
  in_person: Users,
  video:     Video,
}

const CHANNEL_COLOR: Record<string, string> = {
  sms:       'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  whatsapp:  'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  email:     'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  call:      'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  in_person: 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
}

function sentimentEmoji(score: number | null): string {
  if (score === null) return ''
  if (score >= 0.4)  return '😊'
  if (score >= 0.1)  return '🙂'
  if (score >= -0.1) return '😐'
  if (score >= -0.4) return '😟'
  return '😢'
}

function formatTime(iso: string): string {
  const d   = new Date(iso)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000)
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (diffDays === 1) return 'Yesterday ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (diffDays < 7)  return d.toLocaleDateString([], { weekday: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export function ConversationThread({
  convertId,
  convertName,
  maxHeight = '480px',
}: ConversationThreadProps) {
  const [interactions, setInteractions] = useState<Interaction[]>([])
  const [loading,      setLoading]      = useState(true)
  const [sending,      setSending]      = useState(false)
  const [message,      setMessage]      = useState('')
  const [channel,      setChannel]      = useState('sms')
  const [filter,       setFilter]       = useState<string>('all')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch(`/api/interactions?convertId=${convertId}&limit=100`)
      .then((r) => r.json())
      .then((data) => setInteractions(data.interactions ?? []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [convertId])

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [interactions])

  const filtered = filter === 'all'
    ? interactions
    : interactions.filter((i) => i.channel === filter)

  async function send() {
    if (!message.trim() || sending) return
    setSending(true)
    try {
      const res = await fetch('/api/interactions', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          convertId,
          channel,
          direction: 'outbound',
          content:   message.trim(),
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setInteractions((prev) => [...prev, data.interaction])
        setMessage('')
      }
    } finally {
      setSending(false)
    }
  }

  const channels = ['all', ...Array.from(new Set(interactions.map((i) => i.channel)))]

  // Group by date
  const grouped: { date: string; items: Interaction[] }[] = []
  for (const item of filtered) {
    const date = new Date(item.createdAt).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
    const last = grouped[grouped.length - 1]
    if (last?.date === date) last.items.push(item)
    else grouped.push({ date, items: [item] })
  }

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-muted-foreground" />
          <span className="font-semibold text-sm">Conversation</span>
          <span className="text-xs text-muted-foreground">({interactions.length})</span>
        </div>
        {/* Channel filter chips */}
        <div className="flex gap-1 overflow-x-auto">
          {channels.map((ch) => (
            <button
              key={ch}
              onClick={() => setFilter(ch)}
              className={`text-xs px-2 py-0.5 rounded-full capitalize whitespace-nowrap transition-colors ${
                filter === ch
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80 text-muted-foreground'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* Message list */}
      <div
        className="flex-1 overflow-y-auto px-4 py-3 space-y-4"
        style={{ maxHeight }}
      >
        {loading && (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No interactions yet. Send a message to start the conversation.
          </div>
        )}

        {grouped.map(({ date, items }) => (
          <div key={date}>
            {/* Date divider */}
            <div className="flex items-center gap-2 my-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">{date}</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {items.map((item) => {
              const isOut   = item.direction === 'outbound'
              const Icon    = CHANNEL_ICON[item.channel] ?? MessageSquare
              const chipCls = CHANNEL_COLOR[item.channel] ?? 'bg-muted text-muted-foreground'

              return (
                <div
                  key={item.id}
                  className={`flex gap-2 mb-2 ${isOut ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {/* Channel icon bubble */}
                  <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[10px] ${chipCls}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>

                  {/* Bubble */}
                  <div className={`max-w-[72%] ${isOut ? 'items-end' : 'items-start'} flex flex-col gap-0.5`}>
                    <div
                      className={`rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                        isOut
                          ? 'bg-primary text-primary-foreground rounded-tr-sm'
                          : 'bg-muted rounded-tl-sm'
                      }`}
                    >
                      {item.content ?? (
                        <span className="italic text-xs opacity-70">
                          {item.channel === 'call'
                            ? `📞 Call${item.duration ? ` (${item.duration}s)` : ''}`
                            : 'No content'}
                        </span>
                      )}
                    </div>
                    <div className={`flex items-center gap-1 text-[10px] text-muted-foreground ${isOut ? 'flex-row-reverse' : ''}`}>
                      <span>{formatTime(item.createdAt)}</span>
                      {item.user && <span>· {item.user.name}</span>}
                      {item.sentiment !== null && (
                        <span title={`Sentiment: ${item.sentiment?.toFixed(2)}`}>
                          {sentimentEmoji(item.sentiment)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Compose bar */}
      <div className="border-t px-3 py-2 flex items-end gap-2 bg-background/50">
        {/* Channel selector */}
        <select
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          className="text-xs border rounded-lg px-2 py-1.5 bg-background flex-shrink-0"
        >
          {['sms', 'whatsapp', 'email', 'in_person'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder={`Message ${convertName}…`}
          rows={1}
          className="flex-1 resize-none text-sm bg-muted rounded-xl px-3 py-2 outline-none placeholder:text-muted-foreground focus:ring-1 focus:ring-primary"
        />

        <button
          onClick={send}
          disabled={!message.trim() || sending}
          className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  )
}
