import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

export function SidebarHeader(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.header)} />
}

const styles = stylex.create({
  header: { display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 },
})
