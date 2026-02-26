/**
 * White-Label Brand Settings
 * GET  /api/settings/brand   — return branding for the current tenant
 * PUT  /api/settings/brand   — update branding (admin only)
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db } from '@/lib/db'
import { hasFeature } from '@/lib/featureFlags'

// ── GET ───────────────────────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  const { user, error } = await requireAuth(request)
  if (error) return error

  const client = await db.client.findUnique({
    where:  { id: user.clientId },
    select: {
      id:           true,
      name:         true,
      slug:         true,
      logo:         true,
      plan:         true,
      brandName:    true,
      brandColor:   true,
      brandLogo:    true,
      customDomain: true,
    },
  })

  if (!client) {
    return NextResponse.json({ error: 'Client not found' }, { status: 404 })
  }

  return NextResponse.json({
    ...client,
    // Effective display values
    displayName:  client.brandName  ?? client.name,
    displayLogo:  client.brandLogo  ?? client.logo,
    primaryColor: client.brandColor ?? '#7C3AED',
  })
}

// ── PUT ───────────────────────────────────────────────────────────────────────
export async function PUT(request: NextRequest) {
  const { user, error } = await requireAuth(request)
  if (error) return error

  // Require admin or super_admin permission
  if (!user.permissions?.includes('settings.update')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // White-label requires Professional plan or above
  const canWhiteLabel = await hasFeature(user.clientId, 'white_label')
  if (!canWhiteLabel) {
    return NextResponse.json(
      { error: 'White-label branding requires the Professional plan or above.' },
      { status: 402 }
    )
  }

  const body = await request.json()
  const { brandName, brandColor, brandLogo, customDomain } = body

  // Validate hex color if provided
  if (brandColor && !/^#[0-9A-Fa-f]{6}$/.test(brandColor)) {
    return NextResponse.json(
      { error: 'brandColor must be a 6-digit hex color e.g. #7C3AED' },
      { status: 400 }
    )
  }

  const updated = await db.client.update({
    where: { id: user.clientId },
    data: {
      ...(brandName    !== undefined && { brandName    }),
      ...(brandColor   !== undefined && { brandColor   }),
      ...(brandLogo    !== undefined && { brandLogo    }),
      ...(customDomain !== undefined && { customDomain }),
    },
    select: {
      id:           true,
      name:         true,
      slug:         true,
      logo:         true,
      plan:         true,
      brandName:    true,
      brandColor:   true,
      brandLogo:    true,
      customDomain: true,
    },
  })

  return NextResponse.json(updated)
}
