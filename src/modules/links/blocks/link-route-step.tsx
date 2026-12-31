import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// A branch's row: its LinkNode, then a LinkRouteTarget or the LinkRouteBranches that fork from it.
export function LinkRouteStep({ wrap = false, ...props }: ComponentProps<'div'> & { wrap?: boolean }) {
  return <div {...props} {...stylex.props(styles.step, wrap && styles.wrapped)} />
}

const styles = stylex.create({
  step: { display: 'flex', alignItems: 'flex-start', minWidth: 0 },
  wrapped: { flexWrap: 'wrap', rowGap: space.sm },
})
