'use client'

/**
 * SpiritualFamilyTree
 *
 * SVG-based tree visualiser using a simple Sugiyama-inspired layout.
 * Ancestors appear above the root, descendants below.
 * Nodes are grouped by depth level and spaced horizontally.
 *
 * No external graph library required — pure SVG + React.
 */

import { useState, useEffect, useRef } from 'react'
import { Users, Loader2, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react'

interface TreeNode {
  id:          string
  firstName:   string
  lastName:    string
  photo:       string | null
  stage:       string
  healthScore: number
  depth:       number
}

interface TreeLink {
  source: string
  target: string
}

interface FamilyTreeData {
  root:  string
  nodes: TreeNode[]
  links: TreeLink[]
  stats: { totalNodes: number; ancestors: number; descendants: number }
}

const NODE_W   = 120
const NODE_H   = 64
const LEVEL_H  = 100
const H_GAP    = 20

function healthColor(score: number): string {
  if (score >= 80) return '#22c55e'
  if (score >= 60) return '#3b82f6'
  if (score >= 40) return '#f59e0b'
  return '#ef4444'
}

interface LayoutNode extends TreeNode {
  x: number
  y: number
}

function layout(nodes: TreeNode[]): LayoutNode[] {
  // Group by depth
  const levels = new Map<number, TreeNode[]>()
  for (const n of nodes) {
    if (!levels.has(n.depth)) levels.set(n.depth, [])
    levels.get(n.depth)!.push(n)
  }

  const sorted = Array.from(levels.keys()).sort((a, b) => a - b)
  const positioned: LayoutNode[] = []

  for (const depth of sorted) {
    const group = levels.get(depth)!
    const totalW = group.length * (NODE_W + H_GAP) - H_GAP
    group.forEach((node, i) => {
      positioned.push({
        ...node,
        x: i * (NODE_W + H_GAP) - totalW / 2 + NODE_W / 2,
        y: depth * -LEVEL_H,  // negative depth = higher on screen
      })
    })
  }

  // Shift y so min y = 20
  const minY = Math.min(...positioned.map((n) => n.y))
  return positioned.map((n) => ({ ...n, y: n.y - minY + 20 }))
}

export function SpiritualFamilyTree({ convertId }: { convertId: string }) {
  const [data,    setData]    = useState<FamilyTreeData | null>(null)
  const [loading, setLoading] = useState(true)
  const [scale,   setScale]   = useState(1)
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    fetch(`/api/converts/${convertId}/family-tree`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [convertId])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!data || data.nodes.length <= 1) {
    return (
      <div className="text-center py-10 text-muted-foreground text-sm">
        <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
        No spiritual family connections yet.
      </div>
    )
  }

  const positioned = layout(data.nodes)
  const nodeMap = new Map(positioned.map((n) => [n.id, n]))

  const maxX = Math.max(...positioned.map((n) => n.x + NODE_W / 2))
  const maxY = Math.max(...positioned.map((n) => n.y + NODE_H))
  const svgW = Math.max(600, maxX + 60)
  const svgH = Math.max(300, maxY + 40)
  const cx   = svgW / 2

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Spiritual Family Tree</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{data.stats.ancestors} ancestors · {data.stats.descendants} disciples</span>
          <button onClick={() => setScale((s) => Math.min(2, s + 0.2))} className="p-1 hover:bg-muted rounded">
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => setScale((s) => Math.max(0.4, s - 0.2))} className="p-1 hover:bg-muted rounded">
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => setScale(1)} className="p-1 hover:bg-muted rounded">
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* SVG canvas */}
      <div className="overflow-auto bg-muted/20" style={{ maxHeight: '480px' }}>
        <svg
          ref={svgRef}
          width={svgW * scale}
          height={svgH * scale}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="block mx-auto"
        >
          {/* Links */}
          {data.links.map((link, i) => {
            const src = nodeMap.get(link.source)
            const tgt = nodeMap.get(link.target)
            if (!src || !tgt) return null
            const x1 = cx + src.x
            const y1 = src.y + NODE_H
            const x2 = cx + tgt.x
            const y2 = tgt.y
            const mid = (y1 + y2) / 2
            return (
              <path
                key={i}
                d={`M${x1},${y1} C${x1},${mid} ${x2},${mid} ${x2},${y2}`}
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth={1.5}
              />
            )
          })}

          {/* Nodes */}
          {positioned.map((node) => {
            const x       = cx + node.x - NODE_W / 2
            const y       = node.y
            const isRoot  = node.id === data.root
            const hColor  = healthColor(node.healthScore)

            return (
              <g key={node.id} transform={`translate(${x}, ${y})`}>
                {/* Card */}
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={8}
                  fill={isRoot ? 'hsl(var(--primary))' : 'hsl(var(--card))'}
                  stroke={isRoot ? 'transparent' : 'hsl(var(--border))'}
                  strokeWidth={1}
                />
                {/* Health bar */}
                <rect
                  x={4}
                  y={NODE_H - 6}
                  width={NODE_W - 8}
                  height={3}
                  rx={1.5}
                  fill="hsl(var(--muted))"
                />
                <rect
                  x={4}
                  y={NODE_H - 6}
                  width={Math.round(((NODE_W - 8) * node.healthScore) / 100)}
                  height={3}
                  rx={1.5}
                  fill={hColor}
                />
                {/* Name */}
                <text
                  x={NODE_W / 2}
                  y={24}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={isRoot ? 700 : 600}
                  fill={isRoot ? 'white' : 'hsl(var(--foreground))'}
                >
                  {node.firstName}
                </text>
                <text
                  x={NODE_W / 2}
                  y={38}
                  textAnchor="middle"
                  fontSize={10}
                  fill={isRoot ? 'rgba(255,255,255,0.8)' : 'hsl(var(--muted-foreground))'}
                >
                  {node.lastName}
                </text>
                <text
                  x={NODE_W / 2}
                  y={52}
                  textAnchor="middle"
                  fontSize={9}
                  fill={isRoot ? 'rgba(255,255,255,0.7)' : 'hsl(var(--muted-foreground))'}
                >
                  {node.stage.replace(/_/g, ' ')}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
