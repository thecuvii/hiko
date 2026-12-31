import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, text } from '@/styles/tokens.stylex'
import { visuallyHidden } from '@/styles/visually-hidden'

// A few days of checks in words, in place of a strip too short to read. The label names what was checked,
// as the strip's does: a tooltip, and read before the words.
export function DomainChecksSummary({
  label,
  children,
  ...props
}: ComponentProps<'span'> & { label: string }) {
  return (
    <span {...props} title={label} {...stylex.props(styles.summary)}>
      <span {...stylex.props(visuallyHidden.root)}>{label}: </span>
      {children}
    </span>
  )
}

const styles = stylex.create({
  summary: { fontSize: text.sm, color: content.secondary, whiteSpace: 'nowrap' },
})
