import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// Which links the page shows, such as "26–50 of 137".
export function LinkPaginationSummary(props: ComponentProps<'span'>) {
  return <span {...props} {...stylex.props(styles.summary)} />
}

const styles = stylex.create({
  summary: { minWidth: 96, fontSize: text.sm, color: content.secondary, fontVariantNumeric: 'tabular-nums' },
})
