import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { background, content, radius, space } from '@/styles/tokens.stylex'

// An icon on a quiet tile above the title.
export function EmptyStateIcon({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>({ 'aria-hidden': true, ...stylex.props(styles.media, xstyle) }, props),
  })
}

const styles = stylex.create({
  media: {
    display: 'grid',
    placeItems: 'center',
    width: 36,
    height: 36,
    marginBottom: space.sm,
    borderRadius: radius.md,
    color: content.secondary,
    backgroundColor: background.raised,
  },
})
