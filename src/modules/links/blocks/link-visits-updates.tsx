import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, space, text } from '@/styles/tokens.stylex'

// New visits arrive independently; the prompt has a place before it exists.
export function LinkVisitsUpdates({ children, ...props }: ComponentProps<'div'>) {
  return (
    <div {...props} {...stylex.props(styles.updates)}>
      <span>Up to 20 recent visits</span>
      {children}
    </div>
  )
}

const styles = stylex.create({
  updates: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 28,
    fontSize: text.sm,
    color: content.secondary,
  },
})
