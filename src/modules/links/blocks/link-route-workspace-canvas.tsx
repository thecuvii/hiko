import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

export function LinkRouteWorkspaceCanvas(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.canvas)} />
}

const styles = stylex.create({
  canvas: { flex: '1', minHeight: 0, position: 'relative' },
})
