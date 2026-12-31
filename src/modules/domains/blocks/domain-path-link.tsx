import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { focusRing } from '@/styles/focus-ring'
import { content, radius, text } from '@/styles/tokens.stylex'

// The path, opening its connection; render it as the router's link. Its hit area covers the DomainPathRow.
export function DomainPathLink({ render, ...props }: useRender.ComponentProps<'a'>) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(stylex.props(styles.link, focusRing.inside), props),
  })
}

const styles = stylex.create({
  link: {
    gridColumn: 'main',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: text.sm,
    color: content.primary,
    textDecoration: 'none',
    outline: 'none',
    '::after': { content: '""', position: 'absolute', inset: 0, borderRadius: radius.sm },
  },
})
