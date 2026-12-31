import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { Card } from '@/components/ui/card'
import { space } from '@/styles/tokens.stylex'

// One dimension's top values: a CardTitle above an AnalyticsBreakdownList. In a grid of two columns, a
// last card left alone in its row takes the whole row instead of leaving a hole beside it.
export function AnalyticsBreakdownCard(props: Omit<ComponentProps<typeof Card>, 'xstyle'>) {
  return <Card {...props} xstyle={styles.card} />
}

const styles = stylex.create({
  card: { gap: space.md, gridColumn: { default: null, ':is(:nth-child(odd):last-child)': '1 / -1' } },
})
