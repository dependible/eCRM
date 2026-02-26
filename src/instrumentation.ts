/**
 * Next.js Instrumentation Hook
 * https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 *
 * This file runs ONCE when the Next.js server process starts.
 * Responsibilities:
 *   1. Boot the background job scheduler
 *   2. Initialise Sentry (when SENTRY_DSN is configured)
 *   3. Register OpenTelemetry (when @vercel/otel is installed)
 *
 * Note: Only runs in Node.js runtime — not in the Edge runtime.
 */

export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return

  // ── 1. Sentry ─────────────────────────────────────────────────────────────
  if (process.env.SENTRY_DSN) {
    try {
      const Sentry = await import('@sentry/nextjs')
      Sentry.init({
        dsn:                    process.env.SENTRY_DSN,
        environment:            process.env.NODE_ENV ?? 'development',
        tracesSampleRate:       parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE ?? '0.1'),
        profilesSampleRate:     parseFloat(process.env.SENTRY_PROFILES_SAMPLE_RATE ?? '0.1'),
        // Capture only unhandled errors in production by default
        integrations: [],
      })
      console.log('[instrumentation] Sentry initialised')
    } catch {
      // @sentry/nextjs not installed — skip silently
      console.warn('[instrumentation] SENTRY_DSN is set but @sentry/nextjs is not installed. Run: bun add @sentry/nextjs')
    }
  }

  // ── 2. OpenTelemetry ──────────────────────────────────────────────────────
  if (process.env.OTEL_EXPORTER_OTLP_ENDPOINT) {
    try {
      const { registerOTel } = await import('@vercel/otel')
      registerOTel({ serviceName: 'dependify-crm' })
      console.log('[instrumentation] OpenTelemetry registered')
    } catch {
      console.warn('[instrumentation] OTEL endpoint set but @vercel/otel not installed. Run: bun add @vercel/otel')
    }
  }

  // ── 3. Background job scheduler ───────────────────────────────────────────
  const { startScheduler } = await import('@/lib/scheduler')
  startScheduler()
}
