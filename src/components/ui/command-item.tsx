import * as stylex from '@stylexjs/stylex'
import { Autocomplete } from '@base-ui/react/autocomplete'
import type { ComponentProps, ReactNode } from 'react'
import { content, menu, radius, text } from '@/styles/tokens.stylex'

// One command: an icon, its label, a quieter hint such as where it leads, and an optional shortcut.
// onClick runs it on a click and on Enter while it is highlighted.
export function CommandItem({
  icon,
  hint,
  shortcut,
  children,
  ...props
}: ComponentProps<typeof Autocomplete.Item> & { icon?: ReactNode; hint?: ReactNode; shortcut?: ReactNode }) {
  return (
    <Autocomplete.Item {...props} {...stylex.props(styles.item)}>
      {icon && <span {...stylex.props(styles.icon)}>{icon}</span>}
      <span {...stylex.props(styles.label)}>{children}</span>
      {hint && <span {...stylex.props(styles.hint)}>{hint}</span>}
      {shortcut}
    </Autocomplete.Item>
  )
}

const styles = stylex.create({
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    height: 36,
    paddingInline: 10,
    boxSizing: 'border-box',
    borderRadius: radius.md,
    fontSize: text.md,
    color: content.primary,
    textDecoration: 'none',
    cursor: 'default',
    userSelect: 'none',
    outline: 'none',
    scrollMarginBlock: 6,
    backgroundColor: { default: 'transparent', ':is([data-highlighted])': menu.highlight },
  },
  icon: { display: 'flex', flexShrink: 0, color: content.secondary },
  label: {
    flexShrink: 0,
    maxWidth: '60%',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
  },
  hint: {
    flexGrow: 1,
    minWidth: 0,
    overflow: 'hidden',
    fontSize: text.sm,
    whiteSpace: 'nowrap',
    textOverflow: 'ellipsis',
    color: content.tertiary,
  },
})
