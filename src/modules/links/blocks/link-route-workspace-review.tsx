import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

export function LinkRouteWorkspaceReview(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.review)} />
}

const styles = stylex.create({
  review: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.md,
    padding: space.lg,
  },
})
