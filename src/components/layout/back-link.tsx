import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { focusRing } from '@/styles/focus-ring'
import { content, text } from '@/styles/tokens.stylex'

// Leads from a detail page back to its list from the page header; render it as the router's link.
export function BackLink({ render, ...props }: useRender.ComponentProps<'a'>) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(stylex.props(styles.back, focusRing.outside), props),
  })
}

// Matches the page title it leads so the header reads as one line.
const styles = stylex.create({
  back: {
    fontSize: text.xl,
    fontWeight: 600,
    lineHeight: 1.3,
    letterSpacing: '-0.01em',
    textDecoration: 'none',
    color: { default: content.secondary, ':hover': content.primary },
    borderRadius: 4,
  },
})
