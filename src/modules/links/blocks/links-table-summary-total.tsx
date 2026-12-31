import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// A count leading the words that explain it, such as "1,940 clicks on matching links in the last 30 days".
export function LinksTableSummaryTotal({
  value,
  children,
  ...props
}: ComponentProps<'span'> & { value: ReactNode }) {
  return (
    <span {...props} {...stylex.props(styles.total)}>
      <span {...stylex.props(styles.value)}>{value}</span> {children}
    </span>
  )
}

const styles = stylex.create({
  total: {
    display: 'flex',
    // The words wrap beside the count on narrow phones, starting on its line.
    alignItems: 'baseline',
    gap: 4,
    minWidth: 0,
    fontSize: text.sm,
    color: content.secondary,
  },
  value: { minWidth: 32, fontWeight: 500, color: content.primary, fontVariantNumeric: 'tabular-nums' },
})
