import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { background, effect, radius, space } from '@/styles/tokens.stylex'

// A raised surface for one group of related content; its children stack, such as a CardTitle, content and a CardFooter.
export function Card({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(stylex.props(styles.root, xstyle), props),
  })
}

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.lg,
    margin: 0,
    padding: 16,
    minWidth: 0,
    borderWidth: 0,
    borderRadius: radius.lg,
    backgroundColor: background.surface,
    boxShadow: effect.raised,
  },
})
