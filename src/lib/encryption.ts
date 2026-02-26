/**
 * PII Field Encryption — AES-256-GCM
 *
 * Encrypts/decrypts individual string values.
 * Encrypted values are stored as: `enc:<hex-iv>:<hex-ciphertext>:<hex-tag>`
 *
 * Environment variable:
 *   ENCRYPTION_KEY  — 64 hex characters (32 bytes), e.g.:
 *                     openssl rand -hex 32
 *
 * In development, if ENCRYPTION_KEY is not set a warning is logged and the
 * plaintext is returned as-is so the app still works.  In production the
 * server will refuse to start without a valid key.
 */

import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'

const ALGORITHM   = 'aes-256-gcm'
const IV_LEN      = 12   // 96-bit IV recommended for GCM
const TAG_LEN     = 16   // 128-bit authentication tag
const ENC_PREFIX  = 'enc:'

// ── Key loading ──────────────────────────────────────────────────────────────

function loadKey(): Buffer | null {
  const raw = process.env.ENCRYPTION_KEY

  if (!raw) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        '[Encryption] FATAL: ENCRYPTION_KEY is not set. ' +
        'Generate one with: openssl rand -hex 32'
      )
    }
    // Development: log once, operate unencrypted
    console.warn(
      '[Encryption] WARNING: ENCRYPTION_KEY not set — PII fields will be stored in plaintext. ' +
      'Set ENCRYPTION_KEY (openssl rand -hex 32) to enable encryption.'
    )
    return null
  }

  if (raw.length !== 64) {
    throw new Error(
      `[Encryption] ENCRYPTION_KEY must be exactly 64 hex characters (32 bytes). Got ${raw.length} chars.`
    )
  }

  return Buffer.from(raw, 'hex')
}

let _key: Buffer | null | undefined = undefined // undefined = not yet loaded

function getKey(): Buffer | null {
  if (_key === undefined) {
    _key = loadKey()
  }
  return _key
}

// ── Core encrypt / decrypt ───────────────────────────────────────────────────

/**
 * Encrypt a plaintext string.
 * Returns `enc:<iv>:<ciphertext>:<tag>` or the original value if no key is set.
 */
export function encrypt(plaintext: string): string {
  const key = getKey()
  if (!key) return plaintext // Dev fallback — no key configured

  if (isEncrypted(plaintext)) return plaintext // Idempotent: already encrypted

  const iv         = randomBytes(IV_LEN)
  const cipher     = createCipheriv(ALGORITHM, key, iv)
  const encrypted  = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag        = cipher.getAuthTag()

  return `${ENC_PREFIX}${iv.toString('hex')}:${encrypted.toString('hex')}:${tag.toString('hex')}`
}

/**
 * Decrypt a ciphertext string produced by `encrypt()`.
 * Returns the original value if it is not an encrypted string.
 */
export function decrypt(value: string): string {
  if (!isEncrypted(value)) return value // Plaintext or unrecognized format

  const key = getKey()
  if (!key) {
    // Key was removed after encryption — return marker so caller can detect
    console.warn('[Encryption] Cannot decrypt: ENCRYPTION_KEY not set')
    return value
  }

  try {
    const rest    = value.slice(ENC_PREFIX.length)
    const parts   = rest.split(':')
    if (parts.length !== 3) throw new Error('invalid format')

    const iv         = Buffer.from(parts[0], 'hex')
    const ciphertext = Buffer.from(parts[1], 'hex')
    const tag        = Buffer.from(parts[2], 'hex')

    const decipher = createDecipheriv(ALGORITHM, key, iv)
    decipher.setAuthTag(tag)

    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8')
  } catch (err) {
    console.error('[Encryption] Decryption failed:', err)
    return value // Return raw value rather than crashing
  }
}

/** Returns true if the value was produced by `encrypt()`. */
export function isEncrypted(value: string): boolean {
  return typeof value === 'string' && value.startsWith(ENC_PREFIX)
}

// ── Convenience helpers for Convert PII fields ───────────────────────────────

export type PiiFields = {
  phone?:    string | null
  email?:    string | null
  whatsapp?: string | null
  address?:  string | null
}

/** Encrypt all PII fields in a Convert-like object.  Returns a patched copy. */
export function encryptPii<T extends PiiFields>(record: T): T & { piiEncrypted: boolean } {
  const out: T & { piiEncrypted: boolean } = { ...record, piiEncrypted: false }

  if (record.phone    != null) out.phone    = encrypt(record.phone)
  if (record.email    != null) out.email    = encrypt(record.email)
  if (record.whatsapp != null) out.whatsapp = encrypt(record.whatsapp)
  if (record.address  != null) out.address  = encrypt(record.address)

  out.piiEncrypted = getKey() !== null
  return out
}

/** Decrypt all PII fields in a Convert-like object.  Returns a patched copy. */
export function decryptPii<T extends PiiFields>(record: T): T {
  const out = { ...record }
  if (record.phone    != null) out.phone    = decrypt(record.phone)
  if (record.email    != null) out.email    = decrypt(record.email)
  if (record.whatsapp != null) out.whatsapp = decrypt(record.whatsapp)
  if (record.address  != null) out.address  = decrypt(record.address)
  return out
}

/** Decrypt an array of Convert-like records. */
export function decryptPiiArray<T extends PiiFields>(records: T[]): T[] {
  return records.map(decryptPii)
}
