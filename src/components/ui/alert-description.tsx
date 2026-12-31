import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

// The message; it takes the banner's free width and keeps authored line breaks.
export function AlertDescription({
  render,
  xstyle,
  ...props
}: useRender.ComponentProps<'div'> & { xstyle?: stylex.StyleXStyles }) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(stylex.props(styles.description, xstyle), props),
  })
}

const styles = stylex.create({
  description: { flexGrow: 1, minWidth: 0, whiteSpace: 'pre-wrap', textWrap: 'pretty' },
})
