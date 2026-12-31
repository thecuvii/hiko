import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { ReactNode } from 'react'
import { focusRing } from '@/styles/focus-ring'
import { background, content, effect, radius, text } from '@/styles/tokens.stylex'

const CURRENT = ':is([aria-current="page"])'
// An expanded parent is only a heading for its sub-pages; the current sub-page carries the chip.
const SELECTED = ':is([aria-current="page"]:not([data-expanded]))'

// A navigation row; render it as the router's link so the current page carries the chip.
// The large size holds an avatar and text, such as a menu trigger for the organization or account.
export function SidebarMenuButton({
  icon,
  size = 'md',
  expanded = false,
  render,
  xstyle,
  children,
  ...props
}: useRender.ComponentProps<'button'> & {
  icon?: ReactNode
  size?: 'md' | 'lg'
  expanded?: boolean
  xstyle?: stylex.StyleXStyles
}) {
  return useRender({
    defaultTagName: 'button',
    render,
    state: { expanded },
    props: mergeProps<'button'>(
      {
        children: (
          <>
            {icon && <span {...stylex.props(styles.icon)}>{icon}</span>}
            {children}
          </>
        ),
        ...stylex.props(
          stylex.defaultMarker(),
          styles.button,
          sizes[size],
          size === 'md' && Boolean(icon) && styles.withIcon,
          focusRing.inside,
          xstyle,
        ),
      },
      props,
    ),
  })
}

const styles = stylex.create({
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
    minWidth: 0,
    boxSizing: 'border-box',
    borderWidth: 0,
    fontFamily: 'inherit',
    fontSize: text.md,
    fontWeight: 500,
    textAlign: 'left',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    userSelect: 'none',
    color: content.primary,
    cursor: 'pointer',
    // The current page is a flat raised chip: lit top edge, hairline and a short drop.
    backgroundColor: {
      default: 'transparent',
      ':hover': background.surface,
      ':is([data-popup-open])': background.surface,
      [SELECTED]: background.selection,
    },
    boxShadow: { default: null, [SELECTED]: effect.selected },
    transitionProperty: 'background-color',
    transitionDuration: '120ms',
  },
  icon: {
    display: 'flex',
    justifyContent: 'center',
    width: 28,
    flexShrink: 0,
    color: { default: content.secondary, [stylex.when.ancestor(CURRENT)]: content.primary },
  },
  // Match the large row's avatar inset while keeping iconless labels aligned with group headings.
  withIcon: { paddingInlineStart: 6 },
})

const sizes = stylex.create({
  md: { height: 32, paddingInline: 10, borderRadius: radius.sm },
  lg: { width: '100%', padding: 6, paddingInlineEnd: 10, borderRadius: radius.md },
})
