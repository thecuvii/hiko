import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The right pane, scrolling when a filter has many values; inset like LinkFiltersTabs so rows line up.
export function LinkFiltersOptions(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.options)} />
}

const styles = stylex.create({
  options: { padding: space.xs, maxHeight: 320, overflowY: 'auto' },
})
