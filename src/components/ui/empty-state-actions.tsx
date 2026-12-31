import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { space } from '@/styles/tokens.stylex'

// The way forward, such as a button that creates the first item.
export function EmptyStateActions({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(stylex.props(styles.content, xstyle), props),
  })
}

const styles = stylex.create({
  content: { marginTop: space.md },
})
