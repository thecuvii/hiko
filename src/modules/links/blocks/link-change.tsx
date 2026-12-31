import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { visuallyHidden } from '@/styles/visually-hidden'
import { content, text } from '@/styles/tokens.stylex'

// One edited field: its name, the value before, the value after and, at the end, which clicks it touches.
export function LinkChange({
  field,
  before,
  after,
  impact,
  ...props
}: Omit<ComponentProps<'li'>, 'children'> & {
  field: string
  before: string
  after: string
  impact?: string
}) {
  return (
    <li {...props} {...stylex.props(styles.change)}>
      <span {...stylex.props(styles.field)}>{field}</span>
      <span {...stylex.props(styles.values)}>
        <span {...stylex.props(styles.before)}>{before}</span>
        <span aria-hidden="true" {...stylex.props(styles.arrow)}>
          →
        </span>
        <span {...stylex.props(visuallyHidden.root)}>changes to</span>
        <span {...stylex.props(styles.after)}>{after}</span>
      </span>
      <span {...stylex.props(styles.impact)}>{impact}</span>
    </li>
  )
}

const styles = stylex.create({
  change: { display: 'grid', gridColumn: '1 / -1', gridTemplateColumns: 'subgrid', fontSize: text.md },
  field: { color: content.secondary, whiteSpace: 'nowrap' },
  impact: { color: content.secondary, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' },
  values: { display: 'flex', gap: 6, minWidth: 0 },
  // The new value is the news, so the old one gives up its room first.
  before: {
    flexShrink: 100,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: content.secondary,
  },
  arrow: { flexShrink: 0, color: content.tertiary },
  after: {
    flexShrink: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: content.primary,
  },
})
