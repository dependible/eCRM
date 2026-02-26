/**
 * GET /api/converts/:id/family-tree
 *
 * Returns the spiritual family tree for a convert — their mentor chain
 * (ancestors) and all converts they have sponsored/discipled (descendants).
 *
 * Tree depth is capped at 4 levels in each direction to prevent runaway queries.
 *
 * Response: { root, nodes[], links[] } — graph format suitable for D3/React Flow
 */

import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { db as prisma } from '@/lib/db'

const MAX_DEPTH = 4

interface TreeNode {
  id:          string
  firstName:   string
  lastName:    string
  photo:       string | null
  stage:       string
  healthScore: number
  depth:       number  // 0 = root, negative = ancestor, positive = descendant
}

interface TreeLink {
  source: string
  target: string
  type:   'mentored' | 'sponsored'
}

async function getConvertBasic(id: string, clientId: string) {
  return prisma.convert.findFirst({
    where:  { id, clientId },
    select: { id: true, firstName: true, lastName: true, photo: true, stage: true, healthScore: true, mentorId: true },
  })
}

async function getDescendants(
  convertId: string,
  clientId:  string,
  depth:     number,
  nodes:     Map<string, TreeNode>,
  links:     TreeLink[],
  maxDepth:  number,
): Promise<void> {
  if (depth > maxDepth) return

  const children = await prisma.convert.findMany({
    where:  { clientId, mentorId: convertId },
    select: { id: true, firstName: true, lastName: true, photo: true, stage: true, healthScore: true, mentorId: true },
  })

  for (const child of children) {
    if (nodes.has(child.id)) continue
    nodes.set(child.id, { ...child, depth })
    links.push({ source: convertId, target: child.id, type: 'mentored' })
    await getDescendants(child.id, clientId, depth + 1, nodes, links, maxDepth)
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await requireAuth(request)
  if ('error' in authResult) return authResult.error
  const { user } = authResult

  const root = await getConvertBasic(params.id, user.clientId)
  if (!root) return NextResponse.json({ error: 'Convert not found' }, { status: 404 })

  const nodes = new Map<string, TreeNode>()
  const links: TreeLink[] = []

  // Root node at depth 0
  nodes.set(root.id, { ...root, depth: 0 })

  // Walk ancestors (mentor chain)
  let current = root
  let ancestorDepth = -1
  while (current.mentorId && Math.abs(ancestorDepth) <= MAX_DEPTH) {
    const mentor = await getConvertBasic(current.mentorId, user.clientId)
    if (!mentor || nodes.has(mentor.id)) break
    nodes.set(mentor.id, { ...mentor, depth: ancestorDepth })
    links.push({ source: mentor.id, target: current.id, type: 'mentored' })
    current = mentor
    ancestorDepth--
  }

  // Walk descendants
  await getDescendants(root.id, user.clientId, 1, nodes, links, MAX_DEPTH)

  return NextResponse.json({
    root:   root.id,
    nodes:  Array.from(nodes.values()),
    links,
    stats: {
      totalNodes:  nodes.size,
      ancestors:   Array.from(nodes.values()).filter((n) => n.depth < 0).length,
      descendants: Array.from(nodes.values()).filter((n) => n.depth > 0).length,
    },
  })
}
