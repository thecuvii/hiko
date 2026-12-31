import { useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { LinkStackFrame } from './blocks/link-stack-frame'
import { aimsAtStackBack } from './aims-at-stack-back'
import { hoveredStackSheet } from './hovered-stack-sheet'
import { linkStackLiftContext } from './link-stack-lift-context'

const aimWindow = 80
const aimHold = 180
const aimSettle = 200

type Sample = { x: number; y: number; t: number }

// A LinkStackFrame whose pointer moves lift peeks, aiming ahead so a quick move up reaches the back sheet across
// the middle one. Lifting is kept here and read by each LinkStackItem, so it never re-renders the sheets' content.
export function LinkStackLifting({
  order,
  busy,
  children,
}: {
  order: readonly string[]
  // A sheet is leaving or arriving, so peeks stay down.
  busy: boolean
  children: ReactNode
}) {
  const [lifted, setLifted] = useState<string | null>(null)
  // A sheet just brought forward ignores the pointer until it moves onto the front sheet's face.
  const [locked, setLocked] = useState(false)
  const [seen, setSeen] = useState(order)
  if (seen !== order) {
    setSeen(order)
    setLifted(null)
    setLocked(true)
  }
  const pointer = useRef({ samples: [] as Sample[], aimUntil: 0, settle: 0 })

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = event.clientY - box.top
    const state = pointer.current
    if (locked) {
      if (!(x >= 0 && x <= box.width && y > 0 && y <= box.height)) return setLifted(null)
      setLocked(false)
    }
    if (busy) return
    const now = performance.now()
    state.samples.push({ x, y, t: now })
    while (state.samples.length > 1 && (state.samples[0]?.t ?? now) < now - aimWindow) state.samples.shift()
    const [, mid, back] = order
    let next = hoveredStackSheet(x, y, box.width, lifted, order)
    const first = state.samples[0]
    const latest = state.samples.at(-1)
    let vy = 0
    if (mid && back && first && latest && latest.t - first.t >= 16) {
      const dt = latest.t - first.t
      vy = (latest.y - first.y) / dt
      if (next !== back && aimsAtStackBack(x, y, box.width, (latest.x - first.x) / dt, vy, lifted === mid)) {
        next = back
        state.aimUntil = now + aimHold
      }
    }
    // Keeps the aim while the pointer still travels up, so the next move does not hand the lift back.
    if (back && lifted === back && next === mid && now < state.aimUntil && vy <= 0.05) next = back
    setLifted(next)
    // Once the pointer rests, the sheet actually under it wins, so a glance does not stick.
    window.clearTimeout(state.settle)
    state.settle = window.setTimeout(() => {
      state.aimUntil = 0
      setLifted((current) => hoveredStackSheet(x, y, box.width, current, order))
    }, aimSettle)
  }

  const onPointerLeave = () => {
    const state = pointer.current
    state.samples = []
    state.aimUntil = 0
    window.clearTimeout(state.settle)
    setLifted(null)
  }

  return (
    <linkStackLiftContext.Provider value={lifted}>
      <LinkStackFrame onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
        {children}
      </LinkStackFrame>
    </linkStackLiftContext.Provider>
  )
}
