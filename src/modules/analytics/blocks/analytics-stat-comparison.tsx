import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'
import { analyticsStatLayout } from './analytics-stat-layout'

// How the number moved against the period before: a change badge and the earlier figure, side by side.
export function AnalyticsStatComparison(props: ComponentProps<'p'>) {
  return <p {...props} {...stylex.props(styles.comparison(analyticsStatLayout.comparisonHeight))} />
}

const styles = stylex.create({
  comparison: (height: number) => ({
    height,
    flexShrink: 0,
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    margin: 0,
    marginTop: space.sm,
    fontSize: text.sm,
    lineHeight: '18px',
    color: content.secondary,
  }),
})
