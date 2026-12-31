import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { content, space } from '@/styles/tokens.stylex'

// Badges placed after the text line up with it.
export function ListItemTitle({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(stylex.props(styles.title, xstyle), props),
  })
}

const styles = stylex.create({
  title: { display: 'flex', alignItems: 'center', gap: space.sm, fontWeight: 500, color: content.primary },
})
