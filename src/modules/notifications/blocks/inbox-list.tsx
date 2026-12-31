import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// InboxItems, one under another.
export function InboxList(props: ComponentProps<'ul'>) {
  return <ul {...props} {...stylex.props(styles.list)} />
}

const styles = stylex.create({
  list: { display: 'flex', flexDirection: 'column', gap: 2, margin: 0, padding: 0, listStyle: 'none' },
})
