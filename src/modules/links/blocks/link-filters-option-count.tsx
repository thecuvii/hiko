import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// How many links carry the value, at the end of its row.
export function LinkFiltersOptionCount(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.count)} />
}

const styles = stylex.create({
  count: { marginInlineStart: 'auto', fontSize: text.sm, color: content.tertiary },
})
