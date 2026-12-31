import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { control } from '@/styles/tokens.stylex'

// The destination Input with a status at its end, such as a spinner while its page is read.
export function LinkComposerDestination({
  status,
  children,
  ...props
}: ComponentProps<'div'> & { status?: ReactNode }) {
  return (
    <div {...props} {...stylex.props(styles.destination)}>
      {children}
      <span {...stylex.props(styles.status)}>{status}</span>
    </div>
  )
}

const styles = stylex.create({
  destination: { position: 'relative', display: 'flex', minWidth: 0 },
  status: {
    position: 'absolute',
    insetInlineEnd: control.paddingInline,
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
    pointerEvents: 'none',
  },
})
