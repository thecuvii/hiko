import { linkStack } from './link-stack'
import type { LinkStackPose } from './link-stack'

// The transform a sheet animates to for its pose; lifted peeks rise far enough to show their header.
export function linkStackTarget(pose: LinkStackPose, lifted: boolean) {
  if (pose === 'exit')
    return { transform: 'translate3d(0, 60px, 0px) scale(0.97)', opacity: 0, filter: 'blur(2px)' }
  const depth = pose === 'front' ? 0 : pose === 'mid' ? linkStack.midDepth : linkStack.backDepth
  const top =
    pose === 'front'
      ? 0
      : pose === 'mid'
        ? lifted
          ? linkStack.midOpenTop
          : linkStack.midRestTop
        : lifted
          ? linkStack.backOpenTop
          : linkStack.backRestTop
  // Compensates the perspective, so the projected top edge matches the pointer's hit bands.
  const y = (top + (pose === 'arrive' ? 12 : 0)) * (1 + depth / linkStack.perspective)
  return {
    transform: `translate3d(0, ${y}px, ${-depth}px) scale(1)`,
    // The back sheet recedes until it is lifted.
    opacity: pose === 'arrive' ? 0 : pose === 'back' && !lifted ? 0.6 : 1,
    filter: pose === 'arrive' ? 'blur(2px)' : 'blur(0px)',
  }
}
