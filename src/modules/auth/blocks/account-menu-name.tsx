import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'

export function AccountMenuName(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.name)} />
}

const styles = stylex.create({
  name: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})
