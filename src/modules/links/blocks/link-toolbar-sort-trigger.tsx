import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { SelectTrigger } from '@/components/ui/select-trigger'

// The trigger of the sort select. Every label is laid out, hidden, in the value's place, so the trigger fits
// the longest one and does not shift between choices.
export function LinkToolbarSortTrigger({
  labels,
  children,
  ...props
}: Omit<ComponentProps<typeof SelectTrigger>, 'xstyle'> & { labels: readonly string[] }) {
  return (
    <SelectTrigger {...props} xstyle={styles.trigger}>
      <span {...stylex.props(styles.value)}>
        <span {...stylex.props(styles.cell)}>{children}</span>
        {labels.map((label) => (
          <span key={label} aria-hidden="true" {...stylex.props(styles.cell, styles.sizer)}>
            {label}
          </span>
        ))}
      </span>
    </SelectTrigger>
  )
}

const styles = stylex.create({
  trigger: { width: 'auto', flexShrink: 0 },
  value: { display: 'grid', minWidth: 0 },
  cell: { gridArea: '1 / 1', minWidth: 0, display: 'flex' },
  sizer: { visibility: 'hidden', whiteSpace: 'nowrap' },
})
