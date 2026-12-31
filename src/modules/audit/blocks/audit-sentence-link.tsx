import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { focusRing } from '@/styles/focus-ring'
import { border, content } from '@/styles/tokens.stylex'

// A target that still exists; render it as the router's link. It wraps with the sentence.
export function AuditSentenceLink({ render, ...props }: useRender.ComponentProps<'a'>) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(stylex.props(styles.link, focusRing.outside), props),
  })
}

const styles = stylex.create({
  link: {
    fontWeight: 500,
    color: content.primary,
    textDecoration: 'underline',
    textUnderlineOffset: 3,
    textDecorationColor: border.default,
    borderRadius: 2,
  },
})
