import { use, type ReactNode } from 'react'
import * as stylex from '@stylexjs/stylex'
import { space } from '@/styles/tokens.stylex'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { PageFrame } from './page-frame'

// Route-level states such as errors and missing pages. Inside a layout they sit in its page column;
// above every layout they bring their own centered column.
export function RouteMessage({ children }: { children: ReactNode }) {
  if (use(PageFrame)) return <div {...stylex.props(styles.stack)}>{children}</div>
  return <main {...stylex.props(styles.stack, styles.page)}>{children}</main>
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: space.lg },
  page: {
    maxWidth: 480,
    marginInline: 'auto',
    padding: { default: space.xxl, [breakpoints.phone]: space.lg },
    paddingTop: { default: 96, [breakpoints.phone]: 48 },
    boxSizing: 'border-box',
  },
})
