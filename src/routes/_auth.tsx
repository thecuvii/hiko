import { createFileRoute, Outlet } from '@tanstack/react-router'
import * as stylex from '@stylexjs/stylex'
import { breakpoints } from '@/styles/breakpoints.stylex'
import { PageFrame } from '@/components/layout/page-frame'

// Signed-out and invitation screens share one narrow centered column.
export const Route = createFileRoute('/_auth')({ component: Layout })

function Layout() {
  return (
    <main {...stylex.props(styles.page)}>
      <PageFrame value>
        <Outlet />
      </PageFrame>
    </main>
  )
}

const styles = stylex.create({
  page: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    maxWidth: 360,
    marginInline: 'auto',
    padding: { default: 32, [breakpoints.phone]: 16 },
    paddingTop: { default: 96, [breakpoints.phone]: 48 },
    boxSizing: 'border-box',
    overflowWrap: 'anywhere',
  },
})
