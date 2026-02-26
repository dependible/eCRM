/**
 * Unit tests for src/lib/encryption.ts
 */

import { describe, it, expect, beforeAll } from 'vitest'
import { encrypt, decrypt, isEncrypted, encryptPii, decryptPii } from '@/lib/encryption'

// ENCRYPTION_KEY is set in setup.ts (64 'a' chars = valid 32-byte key)

describe('encrypt / decrypt', () => {
  it('encrypts a string and produces an enc: prefix', () => {
    const ct = encrypt('secret-phone')
    expect(ct).toMatch(/^enc:/)
  })

  it('round-trips correctly', () => {
    const plain = '+2348012345678'
    expect(decrypt(encrypt(plain))).toBe(plain)
  })

  it('is idempotent on already-encrypted values', () => {
    const ct1 = encrypt('hello')
    const ct2 = encrypt(ct1)
    expect(ct1).toBe(ct2)
  })

  it('returns plaintext unchanged when value is not encrypted', () => {
    expect(decrypt('plain-text')).toBe('plain-text')
  })
})

describe('isEncrypted', () => {
  it('returns true for enc: prefixed strings', () => {
    expect(isEncrypted('enc:abc:def:ghi')).toBe(true)
  })

  it('returns false for plain strings', () => {
    expect(isEncrypted('hello@world.com')).toBe(false)
  })
})

describe('encryptPii / decryptPii', () => {
  const record = {
    id:      'cld_001',
    phone:   '+2348012345678',
    email:   'john@example.com',
    whatsapp: '+2348012345678',
    address: '12 Church Street',
  }

  it('encrypts all PII fields', () => {
    const enc = encryptPii(record)
    expect(isEncrypted(enc.phone!)).toBe(true)
    expect(isEncrypted(enc.email!)).toBe(true)
    expect(isEncrypted(enc.whatsapp!)).toBe(true)
    expect(isEncrypted(enc.address!)).toBe(true)
    expect(enc.piiEncrypted).toBe(true)
  })

  it('decrypts back to original values', () => {
    const enc = encryptPii(record)
    const dec = decryptPii(enc)
    expect(dec.phone).toBe(record.phone)
    expect(dec.email).toBe(record.email)
    expect(dec.whatsapp).toBe(record.whatsapp)
    expect(dec.address).toBe(record.address)
  })

  it('handles null fields without throwing', () => {
    const sparse = { phone: null, email: null, whatsapp: null, address: null }
    const enc    = encryptPii(sparse)
    const dec    = decryptPii(enc)
    expect(dec.phone).toBeNull()
    expect(dec.email).toBeNull()
  })

  it('each encrypt call produces a unique ciphertext (random IV)', () => {
    const ct1 = encrypt('same-value')
    const ct2 = encrypt('same-value')
    expect(ct1).not.toBe(ct2)
  })
})
