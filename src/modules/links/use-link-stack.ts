import { useState } from 'react'
import type { LinkStackPose } from './link-stack'

// The order of a stack of sheets and the hand-off when one is brought forward: the front sheet leaves, then
// arrives at the back. Which peek is lifted lives in LinkStack, so hovering never re-renders the sheets' owner.
export function useLinkStack<Id extends string>(initial: readonly Id[]) {
  const [order, setOrder] = useState<readonly Id[]>(initial)
  const [leaving, setLeaving] = useState<Id | null>(null)
  const [arriving, setArriving] = useState<Id | null>(null)

  const pose = (id: Id): LinkStackPose => {
    if (id === leaving) return 'exit'
    if (id === arriving) return 'arrive'
    const depth = order.indexOf(id)
    return depth <= 0 ? 'front' : depth === 1 ? 'mid' : 'back'
  }

  const promote = (id: Id) => {
    const front = order[0]
    if (leaving || arriving || !front || front === id) return
    setLeaving(front)
    setOrder([id, ...order.filter((item) => item !== id && item !== front), front])
  }

  // The leaving sheet arrives at the back at once, then settles there.
  const settled = (id: Id) => {
    if (id === leaving) {
      setArriving(id)
      setLeaving(null)
    } else if (id === arriving) setArriving(null)
  }

  return { order, busy: leaving !== null || arriving !== null, pose, promote, settled }
}
