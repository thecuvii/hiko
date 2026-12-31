import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'

// Stacks AccountMenuName over AccountMenuRole; the folded sidebar bar shows the avatar alone.
export function AccountMenuIdentity(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.identity)} />
}

const styles = stylex.create({
  identity: {
    display: { default: 'flex', [breakpoints.tablet]: 'none' },
    flexDirection: 'column',
    gap: 1,
    flexGrow: 1,
    minWidth: 0,
    lineHeight: 1.3,
  },
})
