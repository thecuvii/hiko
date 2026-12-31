import { createFileRoute, redirect } from '@tanstack/react-router'
import { LiveAnalyticsView } from '@/modules/analytics/live-analytics-view'
import { liveAnalyticsSearch } from '@/modules/analytics/live-analytics-search'
import { liveAnalyticsDefaultMinutes } from '@/modules/analytics/live-analytics-period'
import { readLiveAnalyticsPeriod } from '@/modules/analytics/read-live-analytics-period'

export const Route = createFileRoute('/org/$orgId/live')({
  validateSearch: liveAnalyticsSearch,
  ssr: false,
  beforeLoad: ({ params, search }) => {
    // Explicit URLs keep their scope. A fresh visit restores only this organization's range.
    if (search.minutes !== undefined) return
    const minutes = readLiveAnalyticsPeriod(params.orgId) ?? liveAnalyticsDefaultMinutes
    throw redirect({
      to: '/org/$orgId/live',
      params,
      search: { ...search, minutes },
      replace: true,
    })
  },
  staticData: { standalone: true },
  component: Page,
})

function Page() {
  const search = Route.useSearch()
  const selection = { ...search, minutes: search.minutes ?? liveAnalyticsDefaultMinutes }
  const navigate = Route.useNavigate()
  return (
    <main>
      <LiveAnalyticsView selection={selection} onChange={(search) => void navigate({ search })} />
    </main>
  )
}
