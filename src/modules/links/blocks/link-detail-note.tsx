import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// The first line of a link's note in its header, cut to the room left; the whole note is its title.
export function LinkDetailNote(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.note)} />
}

const styles = stylex.create({
  note: {
    display: 'block',
    minWidth: 0,
    maxWidth: '100%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
})
