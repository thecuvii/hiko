import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'

// A link's click count with its unit, such as "1.3K clicks": the number reads first, the unit quietly after.
export function LinkClicksCount({
  count,
  unit,
  ...props
}: ComponentProps<'span'> & { count: string; unit: string }) {
  return (
    <span {...props} {...stylex.props(styles.count)}>
      <span {...stylex.props(styles.number)}>{count}</span> {unit}
    </span>
  )
}

const styles = stylex.create({
  count: { whiteSpace: 'nowrap', fontSize: text.sm, color: content.secondary },
  number: { fontSize: text.md, fontWeight: 500, fontVariantNumeric: 'tabular-nums', color: content.primary },
})
