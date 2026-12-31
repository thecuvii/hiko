import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { EditedIcon } from '@/components/icons/edited-icon'
import { focusRing } from '@/styles/focus-ring'
import { background, content, primary, radius, space, text } from '@/styles/tokens.stylex'

const OPEN = ':is([aria-expanded="true"])'

// A part of a link's header that opens something in place, such as its editor or a popover: it keeps the type
// of the text around it, so the header reads as text until pointed at. An empty one reads as a quiet add
// button with its icon. Unsaved edits are marked with a word as well as an icon, so the mark never depends on
// color.
export function LinkDetailField({
  icon,
  edited = false,
  children,
  ...props
}: ComponentProps<'button'> & { icon?: ReactNode; edited?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      {...stylex.props(styles.field, icon !== undefined && styles.add, focusRing.outside)}
    >
      {icon}
      <span {...stylex.props(styles.value)}>{children}</span>
      {edited && (
        <span {...stylex.props(styles.edited)}>
          <EditedIcon />
          edited
        </span>
      )}
    </button>
  )
}

const styles = stylex.create({
  // The hover fill spreads past the text as a shadow, so the field lines up with plain text beside it and
  // keeps its text's width.
  field: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: space.xs,
    minWidth: 0,
    maxWidth: '100%',
    padding: 0,
    borderWidth: 0,
    borderRadius: radius.xs,
    font: 'inherit',
    letterSpacing: 'inherit',
    textAlign: 'start',
    color: 'inherit',
    cursor: 'pointer',
    backgroundColor: { default: 'transparent', ':hover': background.subtle, [OPEN]: background.subtle },
    boxShadow: {
      default: null,
      ':hover': `0 0 0 4px ${background.subtle}`,
      [OPEN]: `0 0 0 4px ${background.subtle}`,
    },
  },
  add: { fontSize: text.md, color: { default: content.secondary, ':hover': content.primary } },
  // Long values wrap, as text would; a LinkDetailNote inside cuts itself to one line.
  value: { minWidth: 0 },
  edited: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    gap: 2,
    fontSize: text.sm,
    fontWeight: 400,
    letterSpacing: 'normal',
    color: primary.text,
  },
})
