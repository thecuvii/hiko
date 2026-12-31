import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { space } from '@/styles/tokens.stylex'

// The LinkSuggestion buttons under the field they fill, which wrap.
export function LinkFieldSuggestions({ label, ...props }: ComponentProps<'div'> & { label: string }) {
  return (
    <div
      role="group"
      aria-label={`Suggested ${label.toLowerCase()}`}
      {...props}
      {...stylex.props(styles.row)}
    />
  )
}

const styles = stylex.create({
  row: { display: 'flex', flexWrap: 'wrap', gap: space.xs, minWidth: 0 },
})
