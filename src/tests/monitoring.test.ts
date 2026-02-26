/**
 * Unit tests for src/lib/monitoring.ts
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { logger, span, captureException } from '@/lib/monitoring'

describe('logger', () => {
  let consoleSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })
  afterEach(() => {
    consoleSpy.mockRestore()
  })

  it('logger.info writes a JSON-formatted log line', () => {
    logger.info('test message', { foo: 'bar' })
    expect(consoleSpy).toHaveBeenCalledOnce()
    const arg = consoleSpy.mock.calls[0][0] as string
    const parsed = JSON.parse(arg)
    expect(parsed.level).toBe('info')
    expect(parsed.msg).toBe('test message')
    expect(parsed.data).toEqual({ foo: 'bar' })
  })
})

describe('span', () => {
  it('returns the value from the wrapped function', async () => {
    const result = await span('test-span', async () => 42)
    expect(result).toBe(42)
  })

  it('re-throws errors from the wrapped function', async () => {
    await expect(
      span('failing-span', async () => { throw new Error('boom') })
    ).rejects.toThrow('boom')
  })
})

describe('captureException', () => {
  it('does not throw even when Sentry is not available', async () => {
    await expect(captureException(new Error('test-error'))).resolves.toBeUndefined()
  })
})
