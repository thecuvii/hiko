import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// The composer's preview column; it stays in view while the form scrolls.
export function LinkComposerAside(props: ComponentProps<'aside'>) {
  return <aside {...props} {...stylex.props(styles.aside)} />
}

const styles = stylex.create({
  aside: {
    position: 'sticky',
    top: 0,
    display: 'flex',
    flexDirection: 'column',
    // Matches a Field, so the heading sits as close to its frame as a label to its control.
    gap: 10,
    minWidth: 0,
  },
})
