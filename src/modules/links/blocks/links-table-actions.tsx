import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// The row's buttons, packed against the end of the actions cell.
export function LinksTableActions(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.actions)} />
}

const styles = stylex.create({
  actions: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 2 },
})
