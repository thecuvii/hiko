import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// Holds a LinkDestinationCard at the end of the bot branch, at a size that fits beside the route.
export function LinkRouteCard(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.frame)} />
}

const styles = stylex.create({
  frame: { width: 260, maxWidth: '100%' },
})
