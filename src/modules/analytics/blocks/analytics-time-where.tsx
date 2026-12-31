import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// Clicks over time beside where they came from, as two cards of equal width and height; stacked where space
// is tight.
export function AnalyticsTimeWhere(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.grid)} />
}

const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'repeat(2, minmax(0, 1fr))',
      [breakpoints.content]: 'minmax(0, 1fr)',
    },
    gap: space.lg,
  },
})
