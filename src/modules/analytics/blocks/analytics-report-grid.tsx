import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// The report's cards two to a row, such as the breakdowns; one per row where space is tight.
export function AnalyticsReportGrid(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.grid)} />
}

const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: { default: 'repeat(2, minmax(0, 1fr))', [breakpoints.content]: 'minmax(0, 1fr)' },
    gap: space.lg,
  },
})
