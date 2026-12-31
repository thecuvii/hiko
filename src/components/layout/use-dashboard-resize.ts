import { useRef, useState, type PointerEvent } from 'react'
import { useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'motion/react'
import type { DashboardLayout } from './dashboard-layout'
import { dashboardPlacements } from './dashboard-placements'
import type { DashboardGrip } from './dashboard-resize-context'
import { resizeDashboardLayout } from './resize-dashboard-layout'

type Handle = { row: number; line?: number; height: boolean }
type Hit = Handle & { cursor: string; grip?: DashboardGrip }
type Room = { width: number; gap: number }

// Pointer resizing for a DashboardGrid, read from where the pointer is rather than from elements of its own.
// Near the line between two cards of a row the pointer moves that line, near a row's bottom edge it makes the row
// taller or shorter, and near the foot of a line it does both, showing the grip of the corner it is over. Parts
// of a card with gestures of their own, such as links, buttons, controls, scrollbars or anything with its own
// cursor, keep them, and nothing resizes while narrow screens stack the cards. While an edge moves, the grid's
// style changes directly so the cards keep up with the pointer; the layout is kept on release. The held grip
// stretches along the way the pointer moves, more the faster it goes, and past a minimum strains toward the
// pointer from the side away from it, springing back when let go.
export function useDashboardResize({
  layout,
  minimums,
  onResize,
}: {
  layout: DashboardLayout
  minimums: Readonly<Record<string, { width: number; height: number }>>
  onResize: (layout: DashboardLayout) => void
}) {
  const gridRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{
    pointerId: number
    x: number
    y: number
    room: Room
    handle: Handle
    from: DashboardLayout
    to: DashboardLayout
  } | null>(null)
  const [hovered, setHovered] = useState<DashboardGrip | null>(null)
  const [held, setHeld] = useState<DashboardGrip | null>(null)
  const still = useReducedMotion() === true
  // Where the pointer is during a drag, and how far past a minimum it went on; springs carry both to the grip.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const shortX = useMotionValue(0)
  const shortY = useMotionValue(0)
  const speedX = useVelocity(pointerX)
  const speedY = useVelocity(pointerY)
  const towardX = useSpring(shortX, spring)
  const towardY = useSpring(shortY, spring)
  const pull = {
    scaleX: useSpring(
      useTransform(() => stretchFor(speedX.get())),
      spring,
    ),
    scaleY: useSpring(
      useTransform(() => stretchFor(speedY.get())),
      spring,
    ),
    strain: useTransform(() => strainToward(towardX.get(), towardY.get())),
    anchor: useTransform(() => anchorAgainst(towardX.get(), towardY.get())),
  }

  // The grid's width, and the gap between the cards of a row as it stands.
  const measure = () => {
    const grid = gridRef.current
    if (!grid) return null
    const placed = boxesIn(grid)
    for (const row of layout.rows) {
      const [first, second] = row.widgets.map((widget) => placed.get(widget.id))
      if (first && second) return { width: grid.clientWidth, gap: second.left - first.right }
    }
    return { width: grid.clientWidth, gap: 0 }
  }
  const show = (next: DashboardLayout) => {
    const grid = gridRef.current
    if (!grid) return
    const shown = dashboardPlacements(next.rows)
    grid.style.setProperty('--dashboard-rows', shown.variables['--dashboard-rows'])
    // Widths alone; a cell's own height only counts once narrow screens stack the cards, and none resize there.
    for (const [id, cell] of cellsIn(grid)) {
      const placement = shown.cells[id]
      if (placement) cell.style.setProperty('--dashboard-span', placement.variables['--dashboard-span'])
    }
  }
  const locateAt = (event: PointerEvent<HTMLDivElement>) => {
    const grid = gridRef.current
    const { target } = event
    if (!grid || !(target instanceof Element)) return null
    if (target.closest(ownGestures) || getComputedStyle(target).cursor !== getComputedStyle(grid).cursor)
      return null
    return locate(grid, layout, event.clientX, event.clientY)
  }
  const hover = (hit: Hit | null) => {
    const grid = gridRef.current
    if (grid) grid.style.cursor = hit?.cursor ?? ''
    const grip = hit?.grip ?? null
    if (grip?.row !== hovered?.row || grip?.slot !== hovered?.slot || grip?.corner !== hovered?.corner)
      setHovered(grip)
  }
  const end = (event: PointerEvent<HTMLDivElement>, keep: boolean) => {
    const current = drag.current
    if (!current || current.pointerId !== event.pointerId) return
    drag.current = null
    setHeld(null)
    shortX.set(0)
    shortY.set(0)
    if (event.pointerType !== 'mouse') hover(null)
    if (keep && JSON.stringify(current.to) !== JSON.stringify(current.from)) onResize(current.to)
    else show(layout)
  }
  // Whether two widgets fit each other's places, as those places stand, without going below their minimums.
  const fits = (source: string, target: string) => {
    const grid = gridRef.current
    if (!grid) return true
    const cells = cellsIn(grid)
    const within = (id: string, cell: HTMLElement | undefined) => {
      const box = cell?.getBoundingClientRect()
      return !box || (box.width >= (minimums[id]?.width ?? 0) && box.height >= (minimums[id]?.height ?? 0))
    }
    return within(source, cells.get(target)) && within(target, cells.get(source))
  }

  return {
    gridProps: {
      ref: gridRef,
      onPointerDownCapture: (event: PointerEvent<HTMLDivElement>) => {
        if (drag.current || (event.pointerType === 'mouse' && event.button !== 0)) return
        const hit = locateAt(event)
        const room = hit && measure()
        if (!hit || !room) return
        // The press belongs to the grid: it selects no text, moves no focus and starts nothing in the card.
        event.preventDefault()
        event.stopPropagation()
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = {
          pointerId: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          room,
          handle: { row: hit.row, line: hit.line, height: hit.height },
          from: layout,
          to: layout,
        }
        hover(hit)
        setHeld(hit.grip ?? null)
        pointerX.jump(event.clientX)
        pointerY.jump(event.clientY)
      },
      onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
        const current = drag.current
        if (!current) {
          hover(locateAt(event))
          return
        }
        if (current.pointerId !== event.pointerId) return
        const moved = resizeDashboardLayout(current.from, minimums, current.handle, current.room, {
          x: event.clientX - current.x,
          y: event.clientY - current.y,
        })
        current.to = moved.layout
        show(moved.layout)
        if (still) return
        pointerX.set(event.clientX)
        pointerY.set(event.clientY)
        shortX.set(moved.shortfall.x)
        shortY.set(moved.shortfall.y)
      },
      onPointerLeave: () => {
        if (!drag.current) hover(null)
      },
      onPointerUp: (event: PointerEvent<HTMLDivElement>) => end(event, true),
      onPointerCancel: (event: PointerEvent<HTMLDivElement>) => end(event, false),
      onLostPointerCapture: (event: PointerEvent<HTMLDivElement>) => end(event, true),
    },
    fits,
    context: { layout, minimums, measure, commit: onResize, hovered, held, pull, still },
  }
}

// What a pointer at this point would resize, read from where the cards are. Within a row's band, which runs from
// its top across the gap below it: near the foot of a line between two cards, both that line and the row's
// height, with the grip of the card on the pointer's side; near the line higher up, the line alone; near the
// row's bottom edge, its height alone.
function locate(grid: HTMLElement, layout: DashboardLayout, x: number, y: number): Hit | null {
  const placed = boxesIn(grid)
  const rows = layout.rows.map((row) =>
    row.widgets.map((widget) => placed.get(widget.id)).filter((box): box is DOMRect => box !== undefined),
  )
  // Narrow screens stack each row's cards, and their edges are not lines between them any more.
  if (rows.some((boxes) => boxes.some((box, slot) => slot > 0 && box.left < boxes[slot - 1].right)))
    return null
  for (const [index, boxes] of rows.entries()) {
    if (boxes.length === 0) continue
    const top = Math.min(...boxes.map((box) => box.top))
    const bottom = Math.max(...boxes.map((box) => box.bottom))
    const next = rows[index + 1]?.[0]
    const below = next ? next.top - bottom : Number.parseFloat(getComputedStyle(grid).rowGap)
    if (y < top || y > bottom + below) continue
    const lines = boxes.slice(1).map((box, offset) => ({
      line: offset + 1,
      x: (boxes[offset].right + box.left) / 2,
      half: (box.left - boxes[offset].right) / 2,
    }))
    for (const line of lines) {
      if (Math.abs(x - line.x) > line.half + cornerReach || y < bottom - cornerReach) continue
      const left = x < line.x
      return {
        row: index,
        line: line.line,
        height: true,
        cursor: left ? 'nwse-resize' : 'nesw-resize',
        grip: {
          row: index,
          slot: left ? line.line - 1 : line.line,
          corner: left ? 'bottomRight' : 'bottomLeft',
        },
      }
    }
    for (const line of lines) {
      if (Math.abs(x - line.x) <= line.half + edgeReach && y <= bottom)
        return { row: index, line: line.line, height: false, cursor: 'ew-resize' }
    }
    if (y >= bottom - edgeReach) return { row: index, height: true, cursor: 'ns-resize' }
    return null
  }
  return null
}

// The grid's cells by widget id; a cell has to be the grid's child for the grid to place it.
function cellsIn(grid: HTMLElement) {
  const cells = new Map<string, HTMLElement>()
  for (const child of grid.children) {
    if (child instanceof HTMLElement && child.dataset.dashboardCell)
      cells.set(child.dataset.dashboardCell, child)
  }
  return cells
}

// Where each card of the grid is on the page, by widget id.
function boxesIn(grid: HTMLElement) {
  const placed = new Map<string, DOMRect>()
  for (const [id, cell] of cellsIn(grid)) placed.set(id, cell.getBoundingClientRect())
  return placed
}

// The grip stretches along an axis the pointer moves on, by up to a quarter at speed.
function stretchFor(speed: number) {
  return 1 + Math.min(Math.abs(speed) / 4000, 0.25)
}

// Past a minimum the grip strains toward the pointer, giving less the further it goes and never a quarter of its
// length; it keeps its thickness.
function strainToward(x: number, y: number) {
  const length = Math.hypot(x, y)
  if (length < 0.5) return 'none'
  const angle = Math.atan2(y, x)
  const scale = 1 + 0.25 * (1 - Math.exp(-length / 40))
  return `rotate(${angle}rad) scaleX(${scale}) rotate(${-angle}rad)`
}

// It stays rooted on the side away from the pointer, the way something pulled out of the ground does.
function anchorAgainst(x: number, y: number) {
  const length = Math.hypot(x, y)
  if (length < 0.5) return '50% 50%'
  return `${50 - (50 * x) / length}% ${50 - (50 * y) / length}%`
}

// A line answers this far into the cards on either side of its gap, and its foot further, up into the row.
const edgeReach = 12
const cornerReach = 48

// Slightly underdamped, so a grip let go of settles with a small wobble.
const spring = { stiffness: 420, damping: 18, mass: 0.8 }

const ownGestures = [
  'a',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[contenteditable="true"]',
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="radio"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="slider"]',
  '[role="menuitem"]',
  '[role="option"]',
].join(', ')
