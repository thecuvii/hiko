import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { border, content, space, text } from '@/styles/tokens.stylex'

// The bar's last row: a note such as the impact estimate, then the actions at the end.
export function LinkSaveBarFooter({
  note,
  children,
  ...props
}: ComponentProps<'div'> & { note?: ReactNode }) {
  return (
    <div {...props} {...stylex.props(styles.footer)}>
      <span {...stylex.props(styles.note)}>{note}</span>
      <span {...stylex.props(styles.actions)}>{children}</span>
    </div>
  )
}

const styles = stylex.create({
  footer: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    paddingTop: space.md,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: border.subtle,
  },
  note: { minWidth: 0, fontSize: text.md, color: content.secondary },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
    marginInlineStart: 'auto',
  },
})
