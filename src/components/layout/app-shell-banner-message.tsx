import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { focusRing } from '@/styles/focus-ring'

// A retained banner keeps its message inside the reserved track; long text remains keyboard-scrollable.
export function AppShellBannerMessage({
  retained = false,
  ...props
}: ComponentProps<'span'> & { retained?: boolean }) {
  return (
    <span
      tabIndex={retained ? 0 : undefined}
      {...props}
      {...stylex.props(styles.message, retained && styles.retained, retained && focusRing.inside)}
    />
  )
}

const styles = stylex.create({
  message: { minWidth: 0 },
  retained: {
    display: 'block',
    height: { default: 'auto', [breakpoints.phone]: 36 },
    maxHeight: { default: 28, [breakpoints.phone]: 36 },
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    overflowWrap: 'anywhere',
  },
})
