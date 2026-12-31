import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

export function AccountMenuRole(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.role)} />
}

const styles = stylex.create({
  role: { fontSize: text.sm, color: content.secondary },
})
