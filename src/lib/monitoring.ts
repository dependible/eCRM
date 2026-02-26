/**
 * Monitoring — Sentry + structured logging
 *
 * This module provides a thin, dependency-free monitoring layer that:
 *   • Captures errors and sends them to Sentry (when SENTRY_DSN is set)
 *   • Wraps operations with timing spans for performance tracing
 *   • Provides structured JSON logging that feeds into any log-aggregation pipeline
 *
 * Sentry SDK is loaded lazily so the app runs fine without SENTRY_DSN.
 *
 * To enable full Sentry integration:
 *   1. bun add @sentry/nextjs
 *   2. Set SENTRY_DSN in .env
 *   3. Uncomment the Sentry import in instrumentation.ts
 *
 * OpenTelemetry traces can be added by installing @vercel/otel and calling
 * registerOTel() in instrumentation.ts.
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface SpanContext {
  name:     string
  op?:      string
  tags?:    Record<string, string | number | boolean>
}

// ── Structured logger ─────────────────────────────────────────────────────────

function formatLog(level: LogLevel, message: string, data?: unknown): string {
  const entry = {
    ts:      new Date().toISOString(),
    level,
    msg:     message,
    ...(data !== undefined && { data }),
  }
  return JSON.stringify(entry)
}

export const logger = {
  debug: (msg: string, data?: unknown) => {
    if (process.env.LOG_LEVEL === 'debug') {
      console.debug(formatLog('debug', msg, data))
    }
  },
  info: (msg: string, data?: unknown) => {
    console.log(formatLog('info', msg, data))
  },
  warn: (msg: string, data?: unknown) => {
    console.warn(formatLog('warn', msg, data))
  },
  error: (msg: string, data?: unknown) => {
    console.error(formatLog('error', msg, data))
  },
}

// ── Sentry integration ────────────────────────────────────────────────────────

let _sentryLoaded = false

async function getSentry() {
  if (!process.env.SENTRY_DSN) return null
  if (_sentryLoaded) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      return require('@sentry/nextjs')
    } catch {
      return null
    }
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Sentry = require('@sentry/nextjs')
    _sentryLoaded = true
    return Sentry
  } catch {
    return null
  }
}

/**
 * Capture an exception and send it to Sentry (when configured).
 * Always logs to stderr as well.
 */
export async function captureException(
  err: unknown,
  context?: Record<string, unknown>
): Promise<void> {
  const msg = err instanceof Error ? err.message : String(err)
  logger.error(msg, context)

  const Sentry = await getSentry()
  if (Sentry) {
    Sentry.withScope((scope: { setExtras: (c: Record<string, unknown>) => void }) => {
      if (context) scope.setExtras(context)
      Sentry.captureException(err)
    })
  }
}

/**
 * Capture a non-fatal message (warning / info level).
 */
export async function captureMessage(
  message: string,
  level: 'info' | 'warning' = 'info',
  context?: Record<string, unknown>
): Promise<void> {
  logger.warn(message, context)

  const Sentry = await getSentry()
  if (Sentry) {
    Sentry.withScope((scope: { setExtras: (c: Record<string, unknown>) => void }) => {
      if (context) scope.setExtras(context)
      Sentry.captureMessage(message, level)
    })
  }
}

// ── Performance spans ─────────────────────────────────────────────────────────

/**
 * Wrap an async operation in a performance span.
 * Returns the result of the wrapped function.
 *
 * Usage:
 *   const result = await span('health-score-batch', () => updateAllHealthScores())
 */
export async function span<T>(
  ctx: SpanContext | string,
  fn: () => Promise<T>
): Promise<T> {
  const name = typeof ctx === 'string' ? ctx : ctx.name
  const start = Date.now()

  try {
    const result = await fn()
    const duration = Date.now() - start
    logger.debug(`[span] ${name} completed in ${duration}ms`)
    return result
  } catch (err) {
    const duration = Date.now() - start
    logger.error(`[span] ${name} failed after ${duration}ms`, { error: String(err) })
    await captureException(err, { span: name, duration })
    throw err
  }
}

// ── API route error wrapper ───────────────────────────────────────────────────

/**
 * Wrap an API handler to catch unhandled errors, log them, and report to Sentry.
 *
 * Usage in a route file:
 *   export const GET = withMonitoring(async (req) => {
 *     ...
 *   })
 */
export function withMonitoring<Args extends unknown[], R>(
  fn: (...args: Args) => Promise<R>
): (...args: Args) => Promise<R> {
  return async (...args: Args): Promise<R> => {
    try {
      return await fn(...args)
    } catch (err) {
      await captureException(err)
      throw err
    }
  }
}
