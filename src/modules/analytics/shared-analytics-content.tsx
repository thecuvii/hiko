import { Text } from '@/components/ui/text'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { SharedAnalyticsReport } from './shared-analytics-report'
import type { SharedAnalytics } from './shared-analytics'

const messages = {
  missing: [
    'Share not found',
    'This share link is incomplete or does not exist. Ask the person who shared it for a new link.',
  ],
  revoked: ['Share revoked', 'The owner has stopped sharing this report. Ask them for a new link.'],
  expired: ['Share expired', 'This report is no longer shared. Ask the person who shared it for a new link.'],
  unavailable: [
    'Report unavailable',
    'The report data is temporarily unavailable or no longer retained. Try again, or contact the person who shared it.',
  ],
} as const

export function SharedAnalyticsContent({
  report,
  isFetching,
  onRetry,
}: {
  report: SharedAnalytics | { status: 'loading' }
  isFetching: boolean
  onRetry: () => void
}) {
  if (report.status === 'loading') return <Text role="status">Loading shared report…</Text>
  if (report.status === 'active') return <SharedAnalyticsReport report={report} />
  const [title, description] = messages[report.status]
  return (
    <EmptyState role="status">
      <EmptyStateTitle>{title}</EmptyStateTitle>
      <EmptyStateDescription>{description}</EmptyStateDescription>
      {report.status === 'unavailable' && (
        <Button disabled={isFetching} onClick={onRetry}>
          {isFetching ? 'Trying…' : 'Try again'}
        </Button>
      )}
    </EmptyState>
  )
}
