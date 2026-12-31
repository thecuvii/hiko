import { animate, type AnimationPlaybackControls } from 'motion/react'
import type { DashboardShiftRegistry } from './dashboard-shift-context'

type Box = { x: number; y: number; width: number; height: number }
type Part = {
  resize: boolean
  // The shift this one sits in, if any; its own move is relative to that one's.
  outer: HTMLElement | null
  box: Box | null
  motion?: AnimationPlaybackControls
}

// The spring every part of a card settles with when a tier changes.
const settle = { type: 'spring', visualDuration: 0.35, bounce: 0.12 } as const
const appear = { duration: 0.24, ease: 'easeOut' } as const

// A card's DashboardShift parts and the watch on its tiers. The container queries alone lay the card out. A
// ResizeObserver on the card's content records where every part is after each resize, and after any render
// that may have moved one; the card's DashboardTierProbe, which the container queries size, says when a query
// flips. By then the stylesheet has already moved the parts, so each is drawn back where it was recorded and
// springs to where it now is (FLIP), before the frame paints. A part inside another moves relative to it; a
// part that has just come into view fades in. Boxes are read against the probe, which scrolls with the
// content, so scrolling is never a move.
export function createDashboardShifts() {
  const parts = new Map<HTMLElement, Part>()
  let origin: HTMLElement | null = null
  let pending = false
  const reduced = typeof window === 'undefined' ? null : window.matchMedia('(prefers-reduced-motion: reduce)')

  // Every part's box against the probe, one read each; a part with no size is not shown.
  const measureAll = () => {
    if (!origin) return
    const from = origin.getBoundingClientRect()
    for (const [element, part] of parts) {
      const box = element.getBoundingClientRect()
      part.box =
        box.width === 0 && box.height === 0
          ? null
          : { x: box.left - from.left, y: box.top - from.top, width: box.width, height: box.height }
    }
  }

  const registry: DashboardShiftRegistry = {
    add: (element, resize) => {
      const outer = element.parentElement?.closest<HTMLElement>('[data-dashboard-shift]') ?? null
      parts.set(element, { resize, outer, box: null })
      registry.record()
      return () => {
        parts.get(element)?.motion?.stop()
        parts.delete(element)
      }
    },
    // Renders can move parts without a resize; one read of them all follows each burst of renders.
    record: () => {
      if (pending) return
      pending = true
      queueMicrotask(() => {
        pending = false
        measureAll()
      })
    },
  }

  // Draws every part back where it was and lets it settle where the stylesheet has just put it.
  const flip = () => {
    const before = new Map<HTMLElement, Box | null>()
    for (const [element, part] of parts) {
      part.motion?.stop()
      element.style.transform = ''
      element.style.opacity = ''
      before.set(element, part.box)
    }
    measureAll()
    for (const [element, part] of parts) {
      const now = part.box
      const was = before.get(element)
      if (!now) continue
      // Motion draws its first keyframe on the next frame, so each part is put at its start now; otherwise the
      // frame about to paint shows it already in place, and it jumps back before it moves.
      if (!was) {
        element.style.opacity = '0'
        part.motion = animate(element, { opacity: [0, 1] }, appear)
        continue
      }
      const outerWas = part.outer ? before.get(part.outer) : null
      const outerNow = part.outer ? parts.get(part.outer)?.box : null
      const carried =
        outerWas && outerNow ? { x: outerWas.x - outerNow.x, y: outerWas.y - outerNow.y } : { x: 0, y: 0 }
      const dx = was.x - now.x - carried.x
      const dy = was.y - now.y - carried.y
      const sx = part.resize && now.width > 0 ? was.width / now.width : 1
      const sy = part.resize && now.height > 0 ? was.height / now.height : 1
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01)
        continue
      element.style.transformOrigin = '0 0'
      element.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`
      part.motion = animate(element, { x: [dx, 0], y: [dy, 0], scaleX: [sx, 1], scaleY: [sy, 1] }, settle)
    }
  }

  // Watches the card through its probe until the returned stop.
  const watch = (probe: HTMLElement) => {
    const content = probe.parentElement
    if (!content) return () => {}
    origin = probe
    let read: string | null = null
    const observer = new ResizeObserver(() => {
      const tier = `${probe.offsetWidth}:${probe.offsetHeight}`
      const crossed = read !== null && read !== tier
      if (crossed && !reduced?.matches) flip()
      else measureAll()
      read = tier
    })
    observer.observe(probe)
    observer.observe(content)
    return () => {
      observer.disconnect()
      origin = null
    }
  }

  return { registry, watch }
}
