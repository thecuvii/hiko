import { createFileRoute, useLocation } from '@tanstack/react-router'
import { SharedAnalyticsPage } from '@/modules/analytics/shared-analytics-page'

export const Route = createFileRoute('/share/analytics')({
  ssr: false,
  head: () => ({
    meta: [
      { title: 'Shared analytics · Hiko' },
      { name: 'robots', content: 'noindex, nofollow' },
      { name: 'referrer', content: 'no-referrer' },
    ],
  }),
  component: Page,
})

function Page() {
  const token = useLocation({ select: (location) => location.hash })
  return <SharedAnalyticsPage key={token} token={token} />
}
