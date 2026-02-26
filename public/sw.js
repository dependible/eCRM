/**
 * Dependify Service Worker — Offline-First PWA
 *
 * Strategy:
 *   • App Shell  → Cache-first (instant loads)
 *   • API calls  → Network-first with offline fallback
 *   • Mutations  → Queue in IndexedDB (Background Sync)
 */

const CACHE_VERSION = 'v1'
const APP_SHELL_CACHE = `dependify-shell-${CACHE_VERSION}`
const DATA_CACHE      = `dependify-data-${CACHE_VERSION}`
const SYNC_QUEUE_KEY  = 'dependify-sync-queue'

// App shell assets to pre-cache
const APP_SHELL_URLS = [
  '/',
  '/offline.html',
  '/manifest.json',
]

// API paths that are safe to cache short-term (GET only)
const CACHEABLE_API_PATHS = [
  '/api/converts',
  '/api/tasks',
  '/api/alerts',
  '/api/milestones',
]

// ── Install ──────────────────────────────────────────────────────────────────

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_SHELL_CACHE).then(cache =>
      cache.addAll(APP_SHELL_URLS).catch(() => {
        // Offline HTML might not exist yet — non-fatal
      })
    ).then(() => self.skipWaiting())
  )
})

// ── Activate ─────────────────────────────────────────────────────────────────

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== APP_SHELL_CACHE && k !== DATA_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  )
})

// ── Fetch ─────────────────────────────────────────────────────────────────────

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests (they go through Background Sync)
  if (request.method !== 'GET') return

  // Skip cross-origin requests
  if (url.origin !== self.location.origin) return

  // App shell: Cache-first
  if (!url.pathname.startsWith('/api/')) {
    event.respondWith(
      caches.match(request).then(cached =>
        cached || fetch(request).then(response => {
          if (response.ok) {
            const clone = response.clone()
            caches.open(APP_SHELL_CACHE).then(cache => cache.put(request, clone))
          }
          return response
        }).catch(() =>
          caches.match('/offline.html') ||
          new Response('<h1>Offline</h1><p>Connect to internet to use Dependify.</p>', {
            headers: { 'Content-Type': 'text/html' }
          })
        )
      )
    )
    return
  }

  // API: Network-first with data cache fallback
  const isCacheable = CACHEABLE_API_PATHS.some(p => url.pathname.startsWith(p))

  if (isCacheable) {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const clone = response.clone()
          caches.open(DATA_CACHE).then(cache => {
            cache.put(request, clone)
          })
        }
        return response
      }).catch(() =>
        caches.match(request).then(cached =>
          cached || new Response(
            JSON.stringify({ error: 'You are offline', cached: false }),
            { headers: { 'Content-Type': 'application/json' }, status: 503 }
          )
        )
      )
    )
    return
  }

  // All other API calls: Network-only
  event.respondWith(
    fetch(request).catch(() =>
      new Response(
        JSON.stringify({ error: 'You are offline' }),
        { headers: { 'Content-Type': 'application/json' }, status: 503 }
      )
    )
  )
})

// ── Background Sync ──────────────────────────────────────────────────────────

self.addEventListener('sync', (event) => {
  if (event.tag === 'dependify-queue-sync') {
    event.waitUntil(processOfflineQueue())
  }
})

async function processOfflineQueue() {
  // Read queue from IndexedDB
  const db = await openSyncDB()
  const queue = await getQueue(db)

  for (const item of queue) {
    try {
      const response = await fetch(item.url, {
        method:  item.method,
        headers: { 'Content-Type': 'application/json', ...item.headers },
        body:    item.body ? JSON.stringify(item.body) : undefined,
      })
      if (response.ok) {
        await removeFromQueue(db, item.id)
      }
    } catch {
      // Will retry on next sync
    }
  }
}

// Simple IndexedDB helpers for the sync queue
function openSyncDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('dependify-sw', 1)
    request.onupgradeneeded = (e) => {
      e.target.result.createObjectStore('queue', { keyPath: 'id', autoIncrement: true })
    }
    request.onsuccess  = (e) => resolve(e.target.result)
    request.onerror    = (e) => reject(e.target.error)
  })
}

function getQueue(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('queue', 'readonly')
    const req = tx.objectStore('queue').getAll()
    req.onsuccess = (e) => resolve(e.target.result)
    req.onerror   = (e) => reject(e.target.error)
  })
}

function removeFromQueue(db, id) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('queue', 'readwrite')
    const req = tx.objectStore('queue').delete(id)
    req.onsuccess = () => resolve()
    req.onerror   = (e) => reject(e.target.error)
  })
}

// ── Push Notifications ────────────────────────────────────────────────────────

self.addEventListener('push', (event) => {
  if (!event.data) return
  const data = event.data.json()

  event.waitUntil(
    self.registration.showNotification(data.title || 'Dependify', {
      body:  data.body || '',
      icon:  '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      data:  data.url ? { url: data.url } : undefined,
      tag:   data.tag || 'dependify-notification',
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(windowClients => {
      const existing = windowClients.find(c => c.url === url && 'focus' in c)
      if (existing) return existing.focus()
      return clients.openWindow(url)
    })
  )
})
