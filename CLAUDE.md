# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Dependify Evangelism CRM** — AI-enhanced Convert Retention Management System for churches. Manages new believers ("converts") through spiritual growth stages with automated follow-up, multi-channel communication, and ML-powered insights.

## Commands

```bash
# Development
bun run dev          # Start dev server on port 3000 (logs to dev.log)
bun run build        # Build standalone bundle + copy static assets
bun start            # Run production server (NODE_ENV=production)
bun run lint         # ESLint (config is intentionally lenient)

# Database (Prisma)
bun run db:push      # Sync schema to database without migration
bun run db:generate  # Regenerate Prisma client after schema changes
bun run db:migrate   # Run migrations (dev)
bun run db:reset     # Reset database and re-run migrations

# AI Microservice (Python)
cd ai-service && uvicorn main:app --reload   # FastAPI on port 8000

# Multi-service production startup (Next.js + Caddy + mini-services)
sh .zscripts/start.sh
```

> **Package manager**: Bun is used throughout (not npm/yarn).

## Architecture

### Services

| Service | Location | Purpose |
|---------|----------|---------|
| Next.js app | `src/` | Full-stack monolith (frontend + 68 API routes) |
| AI service | `ai-service/` | Python FastAPI for ML (churn prediction, sentiment, matching) |
| Voice service | `voice-service/` | Asterisk PBX + Deepgram STT + TTS for voice AI calls |

### Source Layout

```
src/
├── app/
│   ├── api/          # API route handlers (68 endpoints)
│   └── (pages)/      # Next.js App Router pages
├── components/
│   ├── ui/           # shadcn/ui + Radix UI primitives
│   └── (feature)/    # Feature components (converts, tasks, sequences, analytics, etc.)
├── services/         # Business logic (healthScoring, sequenceEngine, alertEngine, gamification, analytics)
├── lib/
│   ├── auth.ts       # JWT auth helpers + requireAuth() middleware
│   └── db.ts         # Prisma client singleton
├── hooks/            # Custom React hooks (usePermissions, useMobile, etc.)
├── store/            # Zustand client state (index.ts)
└── types/            # TypeScript type definitions
```

Path alias: `@/*` maps to `src/*`.

### Database

- **ORM**: Prisma with SQLite (dev: `./db/custom.db`) / PostgreSQL (prod)
- **Schema**: `prisma/schema.prisma` — 60+ models
- **Multi-tenancy**: Every core model carries a `clientId` foreign key. All Prisma queries must filter by `clientId` to enforce tenant isolation.

### Authentication

Custom JWT implementation (not next-auth despite the dependency). Access tokens expire in 15 min, refresh tokens in 7 days.

All protected API routes follow this pattern:

```typescript
export async function GET(request: NextRequest) {
  const { user, error } = await requireAuth(request)  // src/lib/auth.ts
  if (error) return error
  // user.clientId, user.permissions available
  const data = await db.someModel.findMany({ where: { clientId: user.clientId } })
  return NextResponse.json(data)
}
```

### State Management

- **Server state**: TanStack Query (React Query v5) for API data fetching/caching
- **Client state**: Zustand store (`src/store/index.ts`) — persisted to localStorage as `dependify-storage`

### Key Domain Concepts

**Convert lifecycle** — 8 ordered stages:
`New` → `In Follow-up` → `In Classes` → `In Department` → `In Fellowship` → `Established` → `Inactive` → `Transferred`

**Health scoring** — 6-factor system (0–100 scale) in `src/services/healthScoring.ts`:
- Attendance (25%), Communication (20%), Class Progress (20%), Fellowship (15%), Milestones (10%), Follow-up Recency (10%)
- Weights are configurable per tenant

**Roles (11 defaults)**: Super Admin, Admin, Pastor, Zone Leader, Department Head, Follow-up Worker, Mentor, Class Teacher, Fellowship Leader, Member, Viewer

### Automation

- **Sequences** (`src/services/sequenceEngine.ts`): Event-driven workflows. 8 trigger types, 11 action types (send SMS/WhatsApp/Email, create task, change stage, assign worker, etc.)
- **Playbooks** (`src/services/playbookEngine.ts`): Complex multi-step workflows with conditional branching
- **Alerts** (`src/services/alertEngine.ts`): Configurable rules → escalation chains (Worker → Mentor → Leader → Pastor)

### Environment Variables

Required in `.env`:
- `JWT_SECRET` — JWT signing key
- `DATABASE_URL` — Prisma connection string
- API keys for SMS (Twilio), WhatsApp, Email, AI services (`OPENAI_API_KEY`, `DEEPGRAM_API_KEY`, etc.)
