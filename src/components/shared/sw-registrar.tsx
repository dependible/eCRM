'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'

/**
 * ServiceWorkerRegistrar
 *
 * Registers /sw.js on mount (client-only).
 * Shows an offline/online banner via toast.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          // Listen for updates
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing
            if (!newWorker) return
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                toast.info('App update available — reload to get the latest version', {
                  action: {
                    label: 'Reload',
                    onClick: () => window.location.reload(),
                  },
                  duration: 10_000,
                })
              }
            })
          })
        })
        .catch((err) => {
          console.warn('[SW] Registration failed:', err)
        })
    }

    // Online/offline status banners
    const onOnline = () =>
      toast.success('Back online — syncing your offline actions…', { duration: 3000 })

    const onOffline = () =>
      toast.warning('You are offline — actions will sync when reconnected', {
        duration: Infinity,
        id: 'offline-banner',
      })

    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)

    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  return null
}
