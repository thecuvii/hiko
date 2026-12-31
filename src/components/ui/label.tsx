import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { content } from '@/styles/tokens.stylex'

// Pairs a Checkbox or Radio with its text; clicking the text toggles the control.
export function Label({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'label'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'label',
    render,
    props: mergeProps<'label'>(stylex.props(styles.label, xstyle), props),
  })
}

const styles = stylex.create({
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
    color: content.primary,
    cursor: 'pointer',
    userSelect: 'none',
  },
})
