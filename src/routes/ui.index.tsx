import { createFileRoute } from '@tanstack/react-router'
import { lazy, Suspense } from 'react'

const Canvas = import.meta.env.DEV
  ? lazy(() =>
      import('@/modules/catalog/catalog-canvas').then((module) => ({ default: module.CatalogCanvas })),
    )
  : null

export const Route = createFileRoute('/ui/')({
  head: () => ({ meta: [{ title: 'Hiko UI' }, { name: 'robots', content: 'noindex, nofollow' }] }),
  // The group the canvas shows; without one, the group a hash link points into, or the first.
  validateSearch: (search: Record<string, unknown>) => ({
    group: typeof search.group === 'string' && search.group.length > 0 ? search.group : undefined,
  }),
  component: CatalogPage,
})

function CatalogPage() {
  return Canvas ? (
    <Suspense fallback={<p>Loading component canvas…</p>}>
      <Canvas />
    </Suspense>
  ) : null
}
