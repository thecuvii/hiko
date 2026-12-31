import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// Headline AnalyticsStats side by side, as many to a row as fit at a readable width; one per row on phones,
// so a third stat never sits alone under two.
export function AnalyticsStatGrid(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.grid)} />
}

const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'repeat(auto-fit, minmax(min(100%, 168px), 1fr))',
      [breakpoints.phone]: 'minmax(0, 1fr)',
    },
    gap: space.lg,
  },
})
