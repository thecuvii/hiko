import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Where a link sends a click, drawn left to right: a LinkRouteEntry, then LinkRouteBranches.
// Wide routes scroll sideways inside the map instead of squeezing their nodes.
export function LinkRoute(props: ComponentProps<'div'>) {
  return <div role="group" {...props} {...stylex.props(styles.route)} />
}

const styles = stylex.create({
  route: {
    display: 'flex',
    alignItems: 'flex-start',
    minWidth: 0,
    overflowX: 'auto',
    paddingBlock: 2,
  },
})
