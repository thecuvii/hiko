import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { content, space } from '@/styles/tokens.stylex'

// A suggested short code in one row inside a popover above the suggest button: the suggest icon, the code,
// then the action that applies it.
export function LinkSlugOffer({
  icon,
  action,
  children,
  ...props
}: ComponentProps<'div'> & { icon: ReactNode; action: ReactNode }) {
  return (
    <div role="group" {...props} {...stylex.props(styles.offer)}>
      <span aria-hidden="true" {...stylex.props(styles.icon)}>
        {icon}
      </span>
      <span {...stylex.props(styles.value)}>{children}</span>
      {action}
    </div>
  )
}

const styles = stylex.create({
  offer: {
    display: 'flex',
    alignItems: 'center',
    gap: space.sm,
    minWidth: 200,
    padding: space.xs,
    paddingInlineStart: space.sm,
  },
  icon: { display: 'inline-flex', flexShrink: 0, color: content.tertiary },
  value: {
    flexGrow: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontWeight: 500,
    color: content.primary,
  },
})
