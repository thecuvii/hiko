import * as stylex from '@stylexjs/stylex'
import { LazyMotion, m, useReducedMotion } from 'motion/react'
import { chartFrame } from './chart-frame'
import { chartGlide } from './chart-glide'
import { loadChartMotionFeatures } from './load-chart-motion-features'

// A rule glides between readings in plot coordinates, including on pages outside the dashboard.
export function ChartReadingRule({ x }: { x: number }) {
  const still = useReducedMotion() === true
  const left = `${x}%`
  return (
    <LazyMotion features={loadChartMotionFeatures} strict>
      <m.div
        aria-hidden="true"
        initial={{ left }}
        animate={{ left }}
        transition={still ? { duration: 0 } : chartGlide}
        {...stylex.props(chartFrame.rule)}
      />
    </LazyMotion>
  )
}
