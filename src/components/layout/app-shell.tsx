import * as stylex from '@stylexjs/stylex'
import type { ComponentProps, ReactNode } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { appShell } from './app-shell.stylex'

// A sidebar column beside the page column: compose the sidebar, then AppShellMain. An AppShellBanner
// passed as `banner` spans both columns and stays at the top of the window.
export function AppShell({ banner, children, ...props }: ComponentProps<'div'> & { banner?: ReactNode }) {
  return (
    <div
      {...props}
      {...stylex.props(styles.shell, Boolean(banner) && withBanner, Boolean(banner) && styles.withBanner)}
    >
      {banner}
      {children}
    </div>
  )
}

// The wrapped phone banner scrolls with the page, so it contributes no sticky offset.
const withBanner = stylex.createTheme(appShell, {
  bannerHeight: { default: '36px', [breakpoints.phone]: '0px' },
})

const styles = stylex.create({
  shell: {
    display: 'grid',
    gridTemplateColumns: { default: '248px minmax(0, 1fr)', [breakpoints.tablet]: 'minmax(0, 1fr)' },
    // On phones the sidebar stacks on top; only the page row takes the leftover height.
    gridTemplateRows: { default: null, [breakpoints.tablet]: 'auto 1fr' },
    minHeight: '100dvh',
  },
  withBanner: {
    gridTemplateRows: { default: 'auto 1fr', [breakpoints.tablet]: 'auto auto 1fr' },
  },
})
