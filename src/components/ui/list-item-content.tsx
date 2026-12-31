import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

// Stacks ListItemTitle and ListItemDescription and takes the row's free width.
export function ListItemContent({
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
  content: { display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1, minWidth: 0 },
})
