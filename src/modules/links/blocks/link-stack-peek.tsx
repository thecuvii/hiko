import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { content, control, primary, radius, text } from '@/styles/tokens.stylex'

// A sheet's title, reading like a DialogTitle; it is what shows when the sheet lifts from behind. A dot marks
// something waiting in it, such as suggested tags.
export function LinkStackPeek({
  marked = false,
  children,
  ...props
}: ComponentProps<'h2'> & { marked?: boolean }) {
  return (
    <h2 {...props} {...stylex.props(styles.peek)}>
      {children}
      {marked && <span aria-hidden="true" {...stylex.props(styles.dot)} />}
    </h2>
  )
}

const styles = stylex.create({
  peek: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minHeight: control.height,
    margin: 0,
    fontSize: text.lg,
    fontWeight: 600,
    lineHeight: 1.4,
    color: content.primary,
  },
  dot: { width: 6, height: 6, borderRadius: radius.full, backgroundColor: primary.base },
})
