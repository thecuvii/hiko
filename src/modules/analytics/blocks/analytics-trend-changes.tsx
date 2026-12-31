import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// Clicks over time with its changes in a narrower card to the right, both as tall as the trend; stacked
// where space is tight.
export function AnalyticsTrendChanges(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.grid)} />
}

const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 2fr) minmax(0, 1fr)',
      [breakpoints.content]: 'minmax(0, 1fr)',
    },
    gap: space.lg,
  },
})
