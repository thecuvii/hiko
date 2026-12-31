import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { focusRing } from '@/styles/focus-ring'
import { background, content, effect, radius, text } from '@/styles/tokens.stylex'

const CURRENT = ':is([aria-current="page"])'

// A sub-page row; render it as the router's link.
export function SidebarMenuSubButton({ render, ...props }: useRender.ComponentProps<'a'>) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(stylex.props(styles.button, focusRing.inside), props),
  })
}

const styles = stylex.create({
  button: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    height: 28,
    paddingInline: 16,
    boxSizing: 'border-box',
    borderRadius: radius.sm,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    userSelect: 'none',
    fontSize: text.md,
    fontWeight: 500,
    color: { default: content.secondary, ':hover': content.primary, [CURRENT]: content.primary },
    backgroundColor: {
      default: 'transparent',
      ':hover': background.surface,
      [CURRENT]: background.selection,
    },
    boxShadow: { default: null, [CURRENT]: effect.selected },
    transitionProperty: 'background-color',
    transitionDuration: '120ms',
  },
})
