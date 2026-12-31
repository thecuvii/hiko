import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

// The account row and the controls beside it, such as the inbox; the account row takes the room left over.
export function AccountMenuRow(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.row)} />
}

const styles = stylex.create({
  row: { display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 },
})
