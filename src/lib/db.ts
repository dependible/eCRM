/**
 * Prisma Client Singleton
 *
 * Single shared Prisma client instance for the whole application.
 * Re-uses the same instance across hot-reloads in development.
 *
 * PII Encryption (AES-256-GCM) via Prisma Client Extensions:
 *   All Convert writes that include PII fields (phone, email, whatsapp,
 *   address) are automatically encrypted before hitting the DB.
 *   All Convert reads automatically decrypt those fields.
 *   Controlled by the ENCRYPTION_KEY env var (see src/lib/encryption.ts).
 *
 * Note: Uses $extends — compatible with Prisma 5+ / 6+.
 *       $use middleware was removed in Prisma 5.
 */

import { PrismaClient } from '@prisma/client'
import { encryptPii, decryptPii } from '@/lib/encryption'

// ── PII field names that live on the Convert model ───────────────────────────
const PII_FIELDS = ['phone', 'email', 'whatsapp', 'address'] as const

function hasPiiFields(data: Record<string, unknown>): boolean {
  return PII_FIELDS.some(f => data[f] != null)
}

function decryptConvert<T extends Record<string, unknown>>(record: T): T {
  try {
    return decryptPii(record as { phone?: string | null; email?: string | null; whatsapp?: string | null; address?: string | null }) as T
  } catch {
    return record
  }
}

// ── Create client factory ────────────────────────────────────────────────────
function createPrismaClient() {
  const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

  return prisma.$extends({
    query: {
      convert: {
        // ── Writes: encrypt PII before DB ───────────────────────────────────
        async create({ args, query }) {
          const data = args.data as Record<string, unknown>
          if (data && hasPiiFields(data)) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ;(args as any).data = encryptPii(data as Parameters<typeof encryptPii>[0])
          }
          const result = await query(args)
          return decryptConvert(result as Record<string, unknown>) as typeof result
        },

        async update({ args, query }) {
          const data = args.data as Record<string, unknown>
          if (data && hasPiiFields(data)) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ;(args as any).data = encryptPii(data as Parameters<typeof encryptPii>[0])
          }
          const result = await query(args)
          return decryptConvert(result as Record<string, unknown>) as typeof result
        },

        async upsert({ args, query }) {
          const create = args.create as Record<string, unknown>
          const update = args.update as Record<string, unknown>
          if (create && hasPiiFields(create)) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ;(args as any).create = encryptPii(create as Parameters<typeof encryptPii>[0])
          }
          if (update && hasPiiFields(update)) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ;(args as any).update = encryptPii(update as Parameters<typeof encryptPii>[0])
          }
          const result = await query(args)
          return decryptConvert(result as Record<string, unknown>) as typeof result
        },

        // ── Reads: decrypt PII after DB ─────────────────────────────────────
        async findUnique({ args, query }) {
          const result = await query(args)
          return result ? decryptConvert(result as Record<string, unknown>) as typeof result : result
        },

        async findUniqueOrThrow({ args, query }) {
          const result = await query(args)
          return decryptConvert(result as Record<string, unknown>) as typeof result
        },

        async findFirst({ args, query }) {
          const result = await query(args)
          return result ? decryptConvert(result as Record<string, unknown>) as typeof result : result
        },

        async findFirstOrThrow({ args, query }) {
          const result = await query(args)
          return decryptConvert(result as Record<string, unknown>) as typeof result
        },

        async findMany({ args, query }) {
          const results = await query(args)
          return results.map(r => decryptConvert(r as Record<string, unknown>)) as typeof results
        },
      },
    },
  })
}

// ── Singleton ─────────────────────────────────────────────────────────────────
type ExtendedPrismaClient = ReturnType<typeof createPrismaClient>

const globalForPrisma = globalThis as unknown as {
  prisma: ExtendedPrismaClient | undefined
}

export const db: ExtendedPrismaClient =
  globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
