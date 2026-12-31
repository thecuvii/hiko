import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { space } from '@/styles/tokens.stylex'

// Scrolling content other than a list under the CommandHeader, such as what a command will change. Given
// tabIndex={-1} it can hold focus while its content arrives, with the inner focus ring.
export function CommandBody(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.body, focusRing.inside)} />
}

const styles = stylex.create({
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    paddingBlock: space.md,
    paddingInline: space.lg,
  },
})
