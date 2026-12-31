import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// The start of a CommandFooter, taking its free width: what a command will do, or key hints.
export function CommandFooterNote(props: ComponentProps<'p'>) {
  return <p {...props} {...stylex.props(styles.note)} />
}

const styles = stylex.create({
  note: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    flexGrow: 1,
    minWidth: 0,
    margin: 0,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  },
})
