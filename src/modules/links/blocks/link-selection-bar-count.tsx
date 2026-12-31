import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// How many links the bar acts on, ahead of its buttons.
export function LinkSelectionBarCount(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.count)} />
}

const styles = stylex.create({
  count: { marginInlineEnd: 6 },
})
