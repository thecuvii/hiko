import { linkStack } from './link-stack'

// The sheet a pointer at x, y over the front sheet's top edge points at. The middle sheet's own peek lifts it;
// the band just above it belongs to the sheet behind, including while the middle sheet is lifted.
export function hoveredStackSheet<Id extends string>(
  x: number,
  y: number,
  width: number,
  lifted: Id | null,
  order: readonly Id[],
): Id | null {
  const mid = order[1]
  const back = order[2]
  if (!mid || !back || x < linkStack.inset || x > width - linkStack.inset) return null
  if (lifted === mid) {
    if (y < linkStack.midOpenTop && y >= linkStack.midOpenTop - linkStack.backHit) return back
    return y >= linkStack.midOpenTop && y <= 0 ? mid : null
  }
  const backTop =
    lifted === back ? linkStack.midOpenTop - linkStack.backHit : linkStack.midRestTop - linkStack.backHit
  if (y < linkStack.midRestTop && y >= backTop) return back
  return y >= linkStack.midRestTop && y <= 0 ? mid : null
}
