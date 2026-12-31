import * as stylex from '@stylexjs/stylex'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { breakpoints } from '@/styles/breakpoints.stylex'

// The navigation: SidebarGroups down the column, or one scrolling row of items in the folded bar.
export function SidebarContent({ render, ...props }: useRender.ComponentProps<'nav'>) {
  return useRender({
    defaultTagName: 'nav',
    render,
    props: mergeProps<'nav'>(stylex.props(styles.content), props),
  })
}

const styles = stylex.create({
  content: {
    gridColumn: '1 / -1',
    minWidth: 0,
    display: 'flex',
    flexDirection: { default: 'column', [breakpoints.tablet]: 'row' },
    gap: { default: 20, [breakpoints.tablet]: 2 },
    // The column stays in place while its navigation scrolls; the folded bar scrolls sideways instead.
    flexGrow: 1,
    minHeight: 0,
    overflowY: { default: 'auto', [breakpoints.tablet]: 'visible' },
    overflowX: { default: null, [breakpoints.tablet]: 'auto' },
    // Room for the selected chip's shadow while preserving the column's alignment.
    paddingBlock: { default: 0, [breakpoints.tablet]: 5 },
    paddingInline: 5,
    marginInline: { default: -5, [breakpoints.tablet]: 0 },
  },
})
