import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { space } from '@/styles/tokens.stylex'

// Trailing badges and controls, kept on one line.
export function ListItemActions({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(stylex.props(styles.actions, xstyle), props),
  })
}

const styles = stylex.create({
  actions: { display: 'flex', alignItems: 'center', gap: space.sm, flexShrink: 0 },
})
