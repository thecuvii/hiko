import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { border, content, space } from '@/styles/tokens.stylex'

// The top row of a CommandContent: an icon, then a CommandInput or CommandTitle, then a CommandContext.
export function CommandHeader({ icon, children, ...props }: ComponentProps<'div'> & { icon?: ReactNode }) {
  return (
    <div {...props} {...stylex.props(styles.header)}>
      {icon && <span {...stylex.props(styles.icon)}>{icon}</span>}
      {children}
    </div>
  )
}

const styles = stylex.create({
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
    height: 52,
    paddingInline: space.lg,
    boxSizing: 'border-box',
    borderBottomWidth: 1,
    borderBottomStyle: 'solid',
    borderBottomColor: border.subtle,
  },
  icon: { display: 'flex', flexShrink: 0, color: content.tertiary },
})
