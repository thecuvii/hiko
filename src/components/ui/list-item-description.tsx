import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { content, text } from '@/styles/tokens.stylex'

export function ListItemDescription({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(stylex.props(styles.description, xstyle), props),
  })
}

const styles = stylex.create({
  description: { fontSize: text.sm, color: content.secondary, overflowWrap: 'anywhere', textWrap: 'pretty' },
})
