import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The report's stat, trend and breakdown sections, one under another; set aria-busy while a new filter loads to dim the stale numbers.
export function AnalyticsReportSections(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.sections)} />
}

const styles = stylex.create({
  sections: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.xl,
    opacity: { default: 1, ':is([aria-busy="true"])': 0.6 },
    transition: 'opacity 120ms',
  },
})
