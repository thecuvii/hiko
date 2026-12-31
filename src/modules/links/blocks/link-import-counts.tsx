import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// What the import will do, such as "create 380 skip 28 error 4"; each count is labelled in words, so it
// never depends on color. Put a spinner first while rows are being checked.
export function LinkImportCounts({
  counts,
  children,
  ...props
}: ComponentProps<'p'> & { counts: ReadonlyArray<{ label: string; value: string }> }) {
  return (
    <p {...props} {...stylex.props(styles.counts)}>
      {children}
      {counts.map((count) => (
        <span key={count.label}>
          {count.label} <span {...stylex.props(styles.value)}>{count.value}</span>
        </span>
      ))}
    </p>
  )
}

const styles = stylex.create({
  counts: {
    display: 'flex',
    alignItems: 'center',
    gap: space.md,
    margin: 0,
    fontSize: text.sm,
    color: content.secondary,
    fontVariantNumeric: 'tabular-nums',
  },
  value: { fontWeight: 500, color: content.primary },
})
