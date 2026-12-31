import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { appShell } from '@/components/layout/app-shell.stylex'

// A full-height column beside the page; below tablet width it folds into a bar above it,
// with the SidebarHeader and SidebarFooter on one row and the SidebarContent scrolling under them.
export function Sidebar({ xstyle, ...props }: ComponentProps<'aside'> & { xstyle?: stylex.StyleXStyles }) {
  return <aside {...props} {...stylex.props(styles.sidebar, xstyle)} />
}

const styles = stylex.create({
  sidebar: {
    position: { default: 'sticky', [breakpoints.tablet]: 'static' },
    top: appShell.bannerHeight,
    height: { default: `calc(100dvh - ${appShell.bannerHeight})`, [breakpoints.tablet]: 'auto' },
    display: { default: 'flex', [breakpoints.tablet]: 'grid' },
    flexDirection: 'column',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    gap: { default: 16, [breakpoints.tablet]: 4 },
    padding: { default: 12, [breakpoints.tablet]: 8 },
    paddingBottom: { default: 12, [breakpoints.tablet]: 0 },
    boxSizing: 'border-box',
    minWidth: 0,
  },
})
