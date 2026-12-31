import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { content } from '@/styles/tokens.stylex'

// The affordance icon at the end of the trigger; hidden in the folded sidebar bar.
export function AccountMenuIndicator(props: ComponentProps<'span'>) {
  return <span aria-hidden="true" {...props} {...stylex.props(styles.indicator)} />
}

const styles = stylex.create({
  indicator: {
    display: { default: 'flex', [breakpoints.tablet]: 'none' },
    flexShrink: 0,
    color: content.secondary,
  },
})
