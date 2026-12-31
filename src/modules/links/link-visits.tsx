import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { errorMessage } from '@/components/ui/error-message'
import { pluralize } from '@/components/ui/pluralize'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { analytics } from '@/modules/analytics/analytics'
import { LinkEvents } from '@/modules/links/blocks/link-events'
import { LinkEventsSkeleton } from '@/modules/links/blocks/link-events-skeleton'
import { LinkVisitsUpdates } from '@/modules/links/blocks/link-visits-updates'
import { LinkVisitRecords } from '@/modules/links/blocks/link-visit-records'
import { useArrivingRows } from './use-arriving-rows'

// The latest 20 visits to a link, checked every minute. New visits wait behind a prompt and enter at the top
// only when asked, so no row moves on its own; the waiting count is announced at most once a minute.
export function LinkVisits({ id }: { id: string }) {
  const recent = analytics.useRecentClicks(id)
  const { rows, waiting, show } = useArrivingRows(
    recent.data?.items,
    (item) => [item.at, item.route, item.countryCode, item.device, item.os, item.referrer].join('|'),
    20,
  )
  return (
    <>
      <LinkVisitsUpdates>
        {waiting > 0 && (
          <Button size="sm" onClick={show}>
            {pluralize(waiting, 'new visit')} · Show
          </Button>
        )}
      </LinkVisitsUpdates>
      <VisuallyHidden role="status">{waiting > 0 ? `${pluralize(waiting, 'new visit')}` : ''}</VisuallyHidden>
      <LinkEvents>
        {recent.isPending ? (
          <LinkEventsSkeleton />
        ) : recent.error || !recent.data?.available ? (
          <EmptyState>
            <EmptyStateTitle>Visits are unavailable</EmptyStateTitle>
            <EmptyStateDescription>
              {recent.error ? errorMessage(recent.error) : 'Analytics is not set up for this instance'}
            </EmptyStateDescription>
          </EmptyState>
        ) : rows.length === 0 ? (
          <EmptyState>
            <EmptyStateTitle>No visits in 90 days</EmptyStateTitle>
            <EmptyStateDescription>Visits arrive about a minute after they happen</EmptyStateDescription>
          </EmptyState>
        ) : (
          <LinkVisitRecords rows={rows} />
        )}
      </LinkEvents>
    </>
  )
}
