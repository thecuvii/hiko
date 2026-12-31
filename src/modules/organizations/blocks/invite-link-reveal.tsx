import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A freshly created invite link and its copy button, above the note that it is shown once.
export function InviteLinkReveal(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.reveal)} />
}

const styles = stylex.create({
  reveal: { display: 'flex', alignItems: 'center', gap: space.xs, marginBottom: space.xs },
})
