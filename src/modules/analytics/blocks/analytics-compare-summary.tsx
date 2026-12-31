import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { analyticsListLayout } from './analytics-list-layout'

// Selection reserves a bounded summary slot before a request starts; full sentences and citations scroll.
export function AnalyticsCompareSummary(props: ComponentProps<'div'>) {
  return (
    <div
      {...props}
      role="region"
      aria-label="Comparison summary"
      tabIndex={0}
      {...stylex.props(styles.summary(analyticsListLayout.compareSummaryHeight), focusRing.inside)}
    />
  )
}

const styles = stylex.create({
  summary: (height: number) => ({
    height,
    flexShrink: 0,
    minWidth: 0,
    overflow: 'auto',
    overscrollBehavior: 'contain',
    scrollbarGutter: 'stable',
  }),
})
