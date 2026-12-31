import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

const Preview = import.meta.env.DEV
  ? lazy(() => import('@/modules/analytics/blocks/live-analytics-dashboard.preview'))
  : null

// Inherits the development-only guard from /ui. No organization data is loaded here.
export const Route = createFileRoute('/ui/live')({
  head: () => ({
    meta: [{ title: 'Hiko Live · Global traffic preview' }, { name: 'robots', content: 'noindex, nofollow' }],
  }),
  component: PreviewPage,
})

function PreviewPage() {
  return Preview ? (
    <Suspense fallback={<p>Loading global traffic preview…</p>}>
      <Preview immersive />
    </Suspense>
  ) : null
}
