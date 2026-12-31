import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { border } from '@/styles/tokens.stylex'

// Sub-pages hanging off a guide line under the parent's icon.
export function SidebarMenuSub({ render, ...props }: useRender.ComponentProps<'nav'>) {
  return useRender({
    defaultTagName: 'nav',
    render,
    props: mergeProps<'nav'>(stylex.props(styles.sub), props),
  })
}

const styles = stylex.create({
  sub: {
    display: { default: 'flex', [breakpoints.tablet]: 'contents' },
    flexDirection: 'column',
    gap: 2,
    marginInlineStart: 20,
    paddingInlineStart: 8,
    boxShadow: `inset 1px 0 0 ${border.default}`,
  },
})
