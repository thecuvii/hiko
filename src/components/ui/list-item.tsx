import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { border, space } from '@/styles/tokens.stylex'

// One row of a List: ListItemMedia, ListItemContent and ListItemActions, in that order.
export function ListItem({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'li'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'li',
    render,
    props: mergeProps<'li'>(stylex.props(styles.item, xstyle), props),
  })
}

const styles = stylex.create({
  item: {
    // Lets a link in the title stretch across the whole row.
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingBlock: space.sm,
    paddingInline: space.lg,
    boxSizing: 'border-box',
    borderTopWidth: { default: 1, ':first-child': 0 },
    borderTopStyle: 'solid',
    borderTopColor: border.subtle,
  },
})
