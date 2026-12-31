import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { control, space } from '@/styles/tokens.stylex'
import { breakpoints } from '@/styles/breakpoints.stylex'

// Keep the total and trend aligned above a separate update row, including while data loads.
// at the end, wrapping on narrow screens. It keeps the height of a small button, so nothing moves when one
// appears; set aria-busy while a new filter loads to dim the stale numbers.
export function LinksTableSummary(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.summary)} />
}

const styles = stylex.create({
  summary: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 1fr) 160px', [breakpoints.phone]: 'minmax(0, 1fr)' },
    alignItems: 'center',
    columnGap: space.lg,
    rowGap: space.xs,
    minHeight: control.heightSm,
    opacity: { default: 1, ':is([aria-busy="true"])': 0.6 },
    transition: 'opacity 120ms',
  },
})
