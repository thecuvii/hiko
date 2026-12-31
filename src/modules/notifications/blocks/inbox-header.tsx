import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// Holds PopoverTitle over PopoverDescription, inset like the items under it.
export function InboxHeader(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.header)} />
}

const styles = stylex.create({
  header: { display: 'flex', flexDirection: 'column', gap: 2, padding: 8, paddingBottom: space.xs },
})
