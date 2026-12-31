import * as stylex from '@stylexjs/stylex'
import type { ComponentProps } from 'react'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { space } from '@/styles/tokens.stylex'

// The page column of an AppShell; pages stack a header and sections, which carry their own inner rhythm.
export function AppShellMain({
  width = 'full',
  children,
  ...props
}: ComponentProps<'main'> & { width?: 'full' | 'narrow' }) {
  return (
    <main {...props} {...stylex.props(styles.main)}>
      <div {...stylex.props(styles.content, widths[width])}>{children}</div>
    </main>
  )
}

const styles = stylex.create({
  // The shared 1360px workspace frame includes its gutters; narrower pages keep the same left edge.
  main: {
    minWidth: 0,
    width: '100%',
    maxWidth: 1360,
    marginInline: 'auto',
    padding: { default: '16px 32px 32px', [breakpoints.tablet]: '8px 12px 24px' },
    boxSizing: 'border-box',
    overflowWrap: 'anywhere',
  },
  content: { display: 'flex', flexDirection: 'column', gap: space.xl, minWidth: 0 },
})

const widths = stylex.create({
  full: {},
  // Narrow pages keep the shared left edge so page headers never shift between pages.
  narrow: { maxWidth: 720 },
})
