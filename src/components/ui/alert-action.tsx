import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { space } from '@/styles/tokens.stylex'

// The banner makes room for its action when it holds one.
const slot = { 'data-slot': 'alert-action' }

// A follow-up such as retrying, at the end of the banner. It is one text line tall, so a small button
// centres on the first line of the message whether or not the message wraps.
export function AlertAction({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      { ...slot, ...stylex.props(stylex.defaultMarker(), styles.action, xstyle) },
      props,
    ),
  })
}

const styles = stylex.create({
  action: { display: 'flex', alignItems: 'center', gap: space.sm, flexShrink: 0, height: '1lh' },
})
