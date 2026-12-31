import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A panel's buttons, such as Remove and Done, at its end.
export function LinkNodePanelActions(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.actions)} />
}

const styles = stylex.create({
  actions: { display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: space.sm },
})
