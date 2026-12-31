import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { flowChartLayout } from '@/components/charts/flow-chart-layout'

// Keep the flow's outside labels readable without widening a narrow report.
export function AnalyticsFlowViewport({
  chart,
  children,
  ...props
}: ComponentProps<'div'> & { chart: boolean }) {
  return (
    <div
      {...props}
      role="region"
      aria-label="Click flow"
      tabIndex={0}
      {...stylex.props(styles.viewport(flowChartLayout.height), focusRing.inside)}
    >
      <div {...stylex.props(chart && styles.chart)}>{children}</div>
    </div>
  )
}

const styles = stylex.create({
  viewport: (height: number) => ({
    height,
    minWidth: 0,
    maxWidth: '100%',
    overflowX: 'auto',
    overflowY: 'auto',
    scrollbarGutter: 'stable',
    overscrollBehaviorY: 'contain',
    overscrollBehaviorX: 'contain',
    opacity: { default: 1, ':is([aria-busy="true"])': 0.6 },
  }),
  chart: { minWidth: 720 },
})
