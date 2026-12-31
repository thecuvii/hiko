import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { radius, text } from '@/styles/tokens.stylex'

// A key or chord, such as ⌘K or ⏎; it takes the color of the text around it.
export function CommandShortcut(props: ComponentProps<'kbd'>) {
  return <kbd {...props} {...stylex.props(styles.shortcut)} />
}

const styles = stylex.create({
  shortcut: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    minWidth: 20,
    height: 20,
    paddingInline: 5,
    boxSizing: 'border-box',
    borderRadius: radius.xs,
    // The interface font carries the arrow and return glyphs at full size; monospace fonts fall back for them.
    fontFamily: 'inherit',
    fontSize: text.xs,
    lineHeight: 1,
    color: 'inherit',
    // The ring follows the text color so it stays visible on tinted surfaces such as primary buttons.
    boxShadow: 'inset 0 0 0 1px color-mix(in oklch, currentColor 16%, transparent)',
  },
})
