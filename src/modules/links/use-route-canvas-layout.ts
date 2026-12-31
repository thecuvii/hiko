import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import type { NodeChange, Viewport, XYPosition } from '@xyflow/react'
import type { RouteCanvasFlowNode } from './route-canvas-types'
import { routeCanvasMetrics } from './route-canvas-metrics'
import { nextRouteHistoryOperation } from './next-route-history-operation'

type Positions = Record<string, XYPosition>
type Placement = { positions: Positions; rowPositions: Positions }
type HistoryPlacement = Placement & { operation: number }
type Layout = Placement & {
  key: string
  revision: number
  boundary: number
  viewport?: Viewport
  identities: Record<string, { node: string; owner: string }>
  past: HistoryPlacement[]
  future: HistoryPlacement[]
}
const storagePrefix = 'hiko:route-layout:'
const safeId =
  /^(entry|expiry|expired|password|locked|preview|social-preview|device|ios|android|country|destination|geo:[A-Z]{2})$/
const finiteCoordinate = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= 1_000_000

function readLayout(key: string, revision: number, boundary: number): Layout {
  const empty: Layout = {
    key,
    revision,
    boundary,
    positions: {},
    rowPositions: {},
    identities: {},
    past: [],
    future: [],
  }
  try {
    if (typeof window === 'undefined') return empty
    const raw: unknown = JSON.parse(window.localStorage.getItem(`${storagePrefix}${key}`) ?? 'null')
    if (!raw || typeof raw !== 'object') return empty
    const saved = raw as { positions?: unknown; viewport?: unknown }
    if (saved.positions && typeof saved.positions === 'object') {
      for (const [id, value] of Object.entries(saved.positions).slice(0, 200)) {
        if (!safeId.test(id) || !value || typeof value !== 'object') continue
        const position = value as { x?: unknown; y?: unknown }
        if (finiteCoordinate(position.x) && finiteCoordinate(position.y))
          empty.positions[id] = { x: position.x, y: position.y }
      }
    }
    if (saved.viewport && typeof saved.viewport === 'object') {
      const viewport = saved.viewport as { x?: unknown; y?: unknown; zoom?: unknown }
      if (
        finiteCoordinate(viewport.x) &&
        finiteCoordinate(viewport.y) &&
        typeof viewport.zoom === 'number' &&
        viewport.zoom >= 0.2 &&
        viewport.zoom <= 2
      ) {
        empty.viewport = { x: viewport.x, y: viewport.y, zoom: viewport.zoom }
      }
    }
  } catch {
    // A blocked or full storage area must never prevent editing.
  }
  return empty
}

function writeLayout(layout: Layout) {
  try {
    const positions = Object.fromEntries(
      Object.entries(layout.positions)
        .filter(([id]) => safeId.test(id))
        .slice(-200),
    )
    window.localStorage.setItem(
      `${storagePrefix}${layout.key}`,
      JSON.stringify({ positions, viewport: layout.viewport }),
    )
  } catch {
    // Layout preferences are optional; rule editing still works without storage.
  }
}

const placement = (layout: Placement): Placement => ({
  positions: layout.positions,
  rowPositions: layout.rowPositions,
})

const samePosition = (left: XYPosition | undefined, right: XYPosition | undefined) =>
  left?.x === right?.x && left?.y === right?.y

function samePositions(left: Positions, right: Positions) {
  return (
    Object.keys(left).length === Object.keys(right).length &&
    Object.entries(left).every(([id, position]) => samePosition(position, right[id]))
  )
}

const samePlacement = (left: Placement, right: Placement) =>
  samePositions(left.positions, right.positions) && samePositions(left.rowPositions, right.rowPositions)

function positioned(layout: Layout, positions: Positions): Placement {
  const rowPositions = { ...layout.rowPositions }
  for (const { node, owner } of Object.values(layout.identities))
    if (positions[node]) rowPositions[owner] = positions[node]
  return { positions, rowPositions }
}

function restoredPlacement(layout: Layout, saved: Placement): Placement {
  const positions = { ...layout.positions, ...saved.positions }
  const rowPositions = { ...layout.rowPositions, ...saved.rowPositions }
  for (const { node, owner } of Object.values(layout.identities))
    if (rowPositions[owner]) positions[node] = rowPositions[owner]
  return { positions, rowPositions }
}

function includeNodes(
  layout: Layout,
  nodes: RouteCanvasFlowNode[],
  revision: number,
  restoring = false,
): Layout {
  const positions = { ...layout.positions }
  const rowPositions = { ...layout.rowPositions }
  const identities: Layout['identities'] = {}
  const activeOwners = new Map(Object.values(layout.identities).map((identity) => [identity.node, identity]))
  for (const node of nodes) {
    const rule = node.data.rule
    if (!rule) continue
    // A new saved base can normalize row IDs. Reassign those IDs through the active country owner;
    // ordinary draft edits retain row ownership through renames, removals and Undo.
    const previous = revision !== layout.revision ? activeOwners.get(node.id) : layout.identities[rule]
    identities[rule] = { node: node.id, owner: previous?.owner ?? `${revision}:${rule}` }
  }
  for (const node of nodes) {
    const rule = node.data.rule
    const owner = rule ? identities[rule].owner : undefined
    if (owner && layout.rowPositions[owner]) {
      positions[node.id] = layout.rowPositions[owner]
      continue
    }
    const cached = positions[node.id]
    const occupied =
      !restoring &&
      owner &&
      cached &&
      nodes.some((other) => {
        if (other.id === node.id) return false
        const otherOwner = other.data.rule ? identities[other.data.rule].owner : undefined
        const position = (otherOwner && layout.rowPositions[otherOwner]) || positions[other.id]
        return (
          position &&
          Math.abs(position.x - cached.x) < routeCanvasMetrics.width &&
          Math.abs(position.y - cached.y) < routeCanvasMetrics.height
        )
      })
    if (!cached || occupied) {
      const position = { ...node.position }
      // Insert only the new card. Existing cards and the viewport stay where the user left them.
      while (
        Object.entries(positions).some(
          ([id, placed]) =>
            id !== node.id &&
            Math.abs(placed.x - position.x) < routeCanvasMetrics.width + 32 &&
            Math.abs(placed.y - position.y) < routeCanvasMetrics.branchStep,
        )
      )
        position.y += routeCanvasMetrics.branchStep
      positions[node.id] = position
    }
    if (owner) rowPositions[owner] = positions[node.id]
  }
  return { ...layout, revision, positions, rowPositions, identities }
}

function restoreLayout(
  key: string,
  nodes: RouteCanvasFlowNode[],
  revision: number,
  boundary: number,
): Layout {
  // Inspect restored coordinates together before repairing overlap, so Undo retains the original layout.
  const layout = includeNodes(readLayout(key, revision, boundary), nodes, revision, true)
  const overlaps = nodes.some((node, index) =>
    nodes.slice(index + 1).some((other) => {
      const position = layout.positions[node.id]
      const adjacent = layout.positions[other.id]
      return (
        Math.abs(position.x - adjacent.x) < routeCanvasMetrics.width &&
        Math.abs(position.y - adjacent.y) < routeCanvasMetrics.height
      )
    }),
  )
  if (!overlaps) return layout
  // Enlarged cards may overlap saved positions. Repair only actual overlap, retaining the original
  // arrangement in Undo and keeping the viewport and coordinates for nodes outside the current graph.
  return {
    ...layout,
    ...positioned(layout, {
      ...layout.positions,
      ...Object.fromEntries(nodes.map((node) => [node.id, node.position])),
    }),
    past: [{ ...placement(layout), operation: nextRouteHistoryOperation() }],
  }
}

// Persistence contains coordinates only. No destinations, conditions, drafts or secrets enter storage.
export function useRouteCanvasLayout(
  key: string,
  graphNodes: RouteCanvasFlowNode[],
  revision: number,
  boundary = 0,
  onEdit?: () => void,
) {
  const [layout, setLayout] = useState(() => restoreLayout(key, graphNodes, revision, boundary))
  const dragStart = useRef<{
    before: Placement
    key: string
    revision: number
    boundary: number
    interrupted: boolean
  } | null>(null)
  const pendingWrite = useRef<Layout | null>(null)
  const flushWrite = useEffectEvent(() => {
    const snapshot = pendingWrite.current
    if (!snapshot) return
    pendingWrite.current = null
    writeLayout(snapshot)
  })
  const ruleNodes = graphNodes.filter((node) => node.data.rule)
  const identitiesChanged =
    ruleNodes.length !== Object.keys(layout.identities).length ||
    ruleNodes.some((node) => node.data.rule && layout.identities[node.data.rule]?.node !== node.id)
  if (layout.key !== key) setLayout(restoreLayout(key, graphNodes, revision, boundary))
  else if (layout.revision !== revision || layout.boundary !== boundary) {
    setLayout(includeNodes({ ...layout, boundary, past: [], future: [] }, graphNodes, revision))
  } else if (identitiesChanged || graphNodes.some((node) => !layout.positions[node.id]))
    setLayout(includeNodes(layout, graphNodes, revision))

  useLayoutEffect(() => {
    // Track committed geometry before Done can unmount the canvas. A key change flushes the old link's
    // snapshot under its own key; ordinary geometry updates only replace the pending debounced value.
    if (pendingWrite.current && pendingWrite.current.key !== layout.key) flushWrite()
    pendingWrite.current = layout
    const timer = window.setTimeout(flushWrite, 250)
    return () => window.clearTimeout(timer)
  }, [layout])

  useEffect(() => {
    const hidden = () => {
      if (document.visibilityState === 'hidden') flushWrite()
    }
    window.addEventListener('pagehide', flushWrite)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('pagehide', flushWrite)
      document.removeEventListener('visibilitychange', hidden)
      flushWrite()
    }
  }, [])

  return {
    positions: layout.positions,
    viewport: layout.viewport,
    undoId: layout.past.at(-1)?.operation ?? null,
    redoId: layout.future.at(-1)?.operation ?? null,
    clearRedo: () => setLayout((current) => (current.future.length ? { ...current, future: [] } : current)),
    beginDrag: () => {
      dragStart.current = { before: placement(layout), key, revision, boundary, interrupted: false }
    },
    endDrag: () => {
      const drag = dragStart.current
      dragStart.current = null
      if (!drag || drag.key !== key || drag.revision !== revision || drag.boundary !== boundary) return
      const before = drag.before
      const operation = nextRouteHistoryOperation()
      setLayout((current) =>
        samePlacement(before, current)
          ? current
          : { ...current, past: [...current.past.slice(-39), { ...before, operation }], future: [] },
      )
    },
    onNodesChange: (changes: NodeChange<RouteCanvasFlowNode>[]) => {
      const moved = changes.filter((change) => change.type === 'position' && change.position)
      if (!moved.length) return
      const drag = dragStart.current
      const dragging = drag?.key === key && drag.revision === revision && drag.boundary === boundary
      const record =
        !dragging && moved.some((change) => change.type === 'position' && change.dragging !== true)
      const operation = record ? nextRouteHistoryOperation() : 0
      const firstDragMove =
        dragging &&
        !drag.interrupted &&
        moved.some((change) => {
          if (change.type !== 'position' || !change.position) return false
          return !samePosition(drag.before.positions[change.id], change.position)
        })
      if (firstDragMove) drag.interrupted = true
      if (record || firstDragMove) onEdit?.()
      setLayout((current) => {
        const positions = { ...current.positions }
        for (const change of moved)
          if (change.type === 'position' && change.position) positions[change.id] = change.position
        if (samePositions(positions, current.positions)) return current
        return {
          ...current,
          ...positioned(current, positions),
          past: record ? [...current.past.slice(-39), { ...placement(current), operation }] : current.past,
          future: record ? [] : current.future,
        }
      })
    },
    onMoveEnd: (viewport: Viewport) => setLayout((current) => ({ ...current, viewport })),
    arrange: () => {
      const positions = {
        ...layout.positions,
        ...Object.fromEntries(graphNodes.map((node) => [node.id, node.position])),
      }
      if (samePositions(positions, layout.positions)) return
      onEdit?.()
      const operation = nextRouteHistoryOperation()
      setLayout((current) => ({
        ...current,
        ...positioned(current, positions),
        past: [...current.past.slice(-39), { ...placement(current), operation }],
        future: [],
      }))
    },
    undoLayout: () =>
      setLayout((current) => {
        const before = current.past.at(-1)
        return before
          ? {
              ...current,
              ...restoredPlacement(current, before),
              past: current.past.slice(0, -1),
              future: [...current.future, { ...placement(current), operation: before.operation }],
            }
          : current
      }),
    redoLayout: () =>
      setLayout((current) => {
        const after = current.future.at(-1)
        return after
          ? {
              ...current,
              ...restoredPlacement(current, after),
              past: [...current.past, { ...placement(current), operation: after.operation }],
              future: current.future.slice(0, -1),
            }
          : current
      }),
  }
}
