import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { focusRing } from '@/styles/focus-ring'
import { border, content } from '@/styles/tokens.stylex'

// The row's short link; render it as the router's link to the link's page.
export function HomeLinkListTitle({ render, ...props }: useRender.ComponentProps<'a'>) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(stylex.props(styles.title, focusRing.outside), props),
  })
}

const styles = stylex.create({
  title: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontWeight: 500,
    color: content.primary,
    textDecoration: { default: 'none', ':hover': 'underline' },
    textUnderlineOffset: 3,
    textDecorationColor: border.default,
  },
})
