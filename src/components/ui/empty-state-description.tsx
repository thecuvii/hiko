import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { content, text } from '@/styles/tokens.stylex'

export function EmptyStateDescription({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'p'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'p',
    render,
    props: mergeProps<'p'>(stylex.props(styles.description, xstyle), props),
  })
}

const styles = stylex.create({
  description: {
    margin: 0,
    maxWidth: 360,
    fontSize: text.sm,
    lineHeight: 1.5,
    color: content.secondary,
    textWrap: 'pretty',
  },
})
