import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { AnalyticsView } from '@/modules/analytics/analytics-view'
import { analyticsSearch } from '@/modules/analytics/analytics-search'

export const Route = createFileRoute('/org/$orgId/analytics')({
  validateSearch: analyticsSearch,
  ssr: false,
  search: { middlewares: [stripSearchParams({ range: '7d' })] },
  component: Page,
})

function Page() {
  const selection = Route.useSearch()
  const navigate = Route.useNavigate()
  return <AnalyticsView selection={selection} onChange={(search) => void navigate({ search })} />
}
