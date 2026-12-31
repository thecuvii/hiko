import * as stylex from '@stylexjs/stylex'
import { content, effect, menu, primary, radius, text } from '@/styles/tokens.stylex'

// Shared by menus and select popups: a quiet surface with a faint lift, a hairline edge and a lit top.
export const menuStyles = stylex.create({
  popup: {
    color: content.primary,
    backgroundImage: `linear-gradient(in oklch, ${menu.top}, ${menu.bottom})`,
    backgroundColor: menu.bottom,
    borderRadius: radius.lg,
    boxShadow: effect.floating,
    padding: 4,
    boxSizing: 'border-box',
    minWidth: 'var(--anchor-width)',
    maxWidth: 'min(420px, calc(100vw - 32px))',
    maxHeight: 'min(360px, var(--available-height))',
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    outline: 'none',
  },
  // Item radius is the popup radius (12) minus its 4px padding.
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    height: 32,
    paddingInline: 8,
    boxSizing: 'border-box',
    borderRadius: radius.md,
    fontSize: text.md,
    cursor: 'default',
    userSelect: 'none',
    outline: 'none',
    // Items may render as links.
    textDecoration: 'none',
    color: content.primary,
    backgroundColor: { default: 'transparent', ':is([data-highlighted])': menu.highlight },
  },
  icon: { display: 'flex', flexShrink: 0, color: content.secondary },
  // The brand text step: a bare check in the bright brand color disappears on a light menu.
  indicator: { display: 'flex', marginInlineStart: 'auto', color: primary.text },
})
