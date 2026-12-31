import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

export function LinkRouteWorkspaceActions(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.actions)} />
}

const styles = stylex.create({
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    minWidth: 0,
  },
})
