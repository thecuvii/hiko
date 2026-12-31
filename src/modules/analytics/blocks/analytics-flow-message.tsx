import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { flowChartLayout } from '@/components/charts/flow-chart-layout'

// A message in place of the flow, such as no clicks or a failure, holding the flow's height so nothing below moves.
export function AnalyticsFlowMessage(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.message(flowChartLayout.height))} />
}

const styles = stylex.create({
  // The flow chart's stage headers and plot.
  message: (minHeight: number) => ({ minHeight }),
})
