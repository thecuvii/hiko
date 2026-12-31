import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { space } from '@/styles/tokens.stylex'

// A centered placeholder for content that is not there yet: EmptyStateIcon, EmptyStateTitle, EmptyStateDescription, EmptyStateActions.
export function EmptyState({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(stylex.props(styles.empty, xstyle), props),
  })
}

const styles = stylex.create({
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: space.xs,
    paddingBlock: space.xxl,
    paddingInline: space.lg,
    textAlign: 'center',
  },
})
