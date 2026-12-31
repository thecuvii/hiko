import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { control, space } from '@/styles/tokens.stylex'

// Stacks DialogTitle and DialogDescription, leaving room for the close button.
export function DialogHeader({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(stylex.props(styles.header, xstyle), props),
  })
}

const styles = stylex.create({
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.sm,
    // Keeps the title clear of the close button.
    paddingInlineEnd: `calc(${control.heightSm} + ${space.sm})`,
  },
})
