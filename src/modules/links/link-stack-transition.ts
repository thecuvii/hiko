import { linkStack } from './link-stack'
import type { LinkStackPose } from './link-stack'

// A sheet arrives at the back at once, leaves quickly and settles everywhere else.
export function linkStackTransition(pose: LinkStackPose) {
  if (pose === 'arrive') return { duration: 0 }
  return { duration: pose === 'exit' ? linkStack.close : linkStack.open, ease: linkStack.ease }
}
