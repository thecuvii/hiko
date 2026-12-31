import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// The shorten form: the destination input, then HomeComposerActions beside it, or below it where space is
// tight. Its controls sit on the canvas like a toolbar, edge to edge with the cards below.
export function HomeComposer(props: ComponentProps<'form'>) {
  return <form {...props} {...stylex.props(styles.composer)} />
}

const styles = stylex.create({
  composer: {
    display: 'grid',
    gridTemplateColumns: { default: 'minmax(0, 1fr) auto', [breakpoints.content]: 'minmax(0, 1fr)' },
    alignItems: 'center',
    gap: space.sm,
    margin: 0,
  },
})
