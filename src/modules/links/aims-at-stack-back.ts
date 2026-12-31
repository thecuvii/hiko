import { linkStack } from './link-stack'

const lead = 110
const maxLead = 28
const minSpeed = 0.35

// Menu aim: whether a pointer moving at vx, vy reaches the back sheet's band within a short lead, so that
// sheet lifts before the pointer arrives instead of the middle sheet it crosses.
export function aimsAtStackBack(
  x: number,
  y: number,
  width: number,
  vx: number,
  vy: number,
  midLifted: boolean,
) {
  if (y > 0 || vy >= -minSpeed || Math.abs(vy) < Math.abs(vx)) return false
  const speed = Math.hypot(vx, vy)
  const scale = Math.min(maxLead, speed * lead) / speed
  const y2 = y + vy * scale
  const x2 = x + vx * scale
  const near = midLifted ? linkStack.midOpenTop : linkStack.midRestTop
  if (y <= near || y2 > near) return false
  const xAt = x + (x2 - x) * ((near - y) / (y2 - y))
  return xAt >= linkStack.inset && xAt <= width - linkStack.inset
}
