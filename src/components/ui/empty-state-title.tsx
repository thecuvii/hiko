import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { content, text } from '@/styles/tokens.stylex'

export function EmptyStateTitle({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'p'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'p',
    render,
    props: mergeProps<'p'>(stylex.props(styles.title, xstyle), props),
  })
}

const styles = stylex.create({
  title: { margin: 0, fontSize: text.md, fontWeight: 600, color: content.primary },
})
