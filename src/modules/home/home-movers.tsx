import { Link } from '@tanstack/react-router'
import { DashboardNotice } from '@/components/layout/dashboard-notice'
import { DashboardCard } from '@/components/layout/dashboard-card'
import { MoreLink } from '@/components/layout/more-link'
import { errorMessage } from '@/components/ui/error-message'
import { formatNumber } from '@/components/ui/format-number'
import { analytics } from '@/modules/analytics/analytics'
import { analyticsNotSetUp } from '@/modules/analytics/analytics-not-set-up'
import { analyticsThresholds } from '@/modules/analytics/analytics-thresholds'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { HomeCardFooter } from '@/modules/home/blocks/home-card-footer'
import { HomeLinkList } from '@/modules/home/blocks/home-link-list'
import { HomeLinkListSkeleton } from '@/modules/home/blocks/home-link-list-skeleton'
import { HomeMover } from './home-mover'

const threshold = analyticsThresholds.moverWeeklyClicks

// Links whose clicks changed most over the last 7 complete days against the 7 before, in the order and on
// the scale the ranking sends, rising ones first so the bars read as one diverging chart. Only links past the
// threshold rank, so a handful of clicks never reads as a trend; the rest are on the Links page sorted by
// change. While no link qualifies, the card says so.
export function HomeMovers() {
  const organizationId = useOrganizationId()
  const { items, scale, total, available, error, isPending } = analytics.useMovers()
  const more = total - items.length
  return (
    <DashboardCard
      description="Biggest changes in clicks, the 7 days to yesterday against the 7 before"
      busy={isPending}
    >
      {isPending ? (
        <HomeLinkListSkeleton variant="movers" label="Movers" />
      ) : error ? (
        <DashboardNotice tone="error" title="Could not load movers">
          {errorMessage(error)}
        </DashboardNotice>
      ) : !available ? (
        <DashboardNotice title={analyticsNotSetUp}>Links that move show here once it is.</DashboardNotice>
      ) : items.length === 0 ? (
        <DashboardNotice title="No link moved enough to rank">
          Links with {threshold} or more clicks in the 7 days to yesterday rank here by how much they changed.
        </DashboardNotice>
      ) : (
        <HomeLinkList variant="movers" aria-label="Movers">
          {items.map((mover) => (
            <HomeMover key={mover.id} {...mover} gain={scale.gain} loss={scale.loss} />
          ))}
        </HomeLinkList>
      )}
      {more > 0 && (
        <HomeCardFooter>
          <MoreLink
            render={
              <Link to="/org/$orgId/links" params={{ orgId: organizationId }} search={{ sort: 'change' }} />
            }
          >
            {formatNumber(more)} more
          </MoreLink>
        </HomeCardFooter>
      )}
    </DashboardCard>
  )
}
