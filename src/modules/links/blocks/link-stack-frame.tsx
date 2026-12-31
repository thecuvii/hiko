import * as stylex from '@stylexjs/stylex'
import { LazyMotion, MotionConfig } from 'motion/react'
import type { ComponentProps } from 'react'

const loadMotionFeatures = () =>
  import('@/components/layout/dashboard-motion-features').then((module) => module.dashboardMotionFeatures)

// Holds a stack of LinkStackSheets as tall as the front one, seen from just above its top edge so the sheets
// behind peek over it. Reduced motion swaps sheets without animating them.
export function LinkStackFrame(props: ComponentProps<'div'>) {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <div {...props} {...stylex.props(styles.frame)} />
      </MotionConfig>
    </LazyMotion>
  )
}

const styles = stylex.create({
  frame: {
    position: 'relative',
    width: '100%',
    perspective: 1000,
    perspectiveOrigin: '50% 0%',
    transformStyle: 'preserve-3d',
  },
})
