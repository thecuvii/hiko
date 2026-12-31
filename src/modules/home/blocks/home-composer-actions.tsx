import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// HomeComposerDomainTrigger and the submit button; once stacked, the domain fills the row beside the button.
export function HomeComposerActions(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.actions)} />
}

const styles = stylex.create({
  actions: {
    display: 'grid',
    gridTemplateColumns: { default: 'auto auto', [breakpoints.content]: 'minmax(0, 1fr) auto' },
    alignItems: 'center',
    gap: space.sm,
  },
})
