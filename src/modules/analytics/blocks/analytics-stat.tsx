import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Card } from '@/components/ui/card'
import { analyticsStatLayout } from './analytics-stat-layout'

// A headline number card: AnalyticsStatLabel, AnalyticsStatValue, then AnalyticsStatComparison.
export function AnalyticsStat(props: Omit<ComponentProps<typeof Card>, 'xstyle'>) {
  return <Card {...props} xstyle={styles.stat(analyticsStatLayout.cardHeight)} />
}

const styles = stylex.create({
  // The label, value and comparison set their own tighter spacing.
  stat: (minHeight: number) => ({ gap: 0, minHeight, boxSizing: 'border-box', containerType: 'inline-size' }),
})
