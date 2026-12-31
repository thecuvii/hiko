import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// Decline and accept at the end of an invitation, under its details.
export function InviteAnswerActions(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.actions)} />
}

const styles = stylex.create({
  actions: { display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: space.sm },
})
