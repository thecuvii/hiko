import { Link } from '@tanstack/react-router'
import { DashboardNotice } from '@/components/layout/dashboard-notice'
import { DashboardCard } from '@/components/layout/dashboard-card'
import { MoreLink } from '@/components/layout/more-link'
import { errorMessage } from '@/components/ui/error-message'
import { links } from '@/modules/links/links'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { HomeLinkList } from '@/modules/home/blocks/home-link-list'
import { HomeLinkListSkeleton } from '@/modules/home/blocks/home-link-list-skeleton'
import { HomeRecentLink } from './home-recent-link'
import { recentLinksFilter } from './recent-links-filter'

// The newest links, as many as the Links page's first page, each a step away from copying or opening it.
export function HomeRecentLinks() {
  const organizationId = useOrganizationId()
  const { ids, isPending, error } = links.useAll(recentLinksFilter)
  const peak = links.useDailyPeak(ids)
  return (
    <DashboardCard
      description="Clicks in the last 30 days"
      actions={
        <MoreLink render={<Link to="/org/$orgId/links" params={{ orgId: organizationId }} />}>
          All links
        </MoreLink>
      }
      busy={isPending}
    >
      {isPending ? (
        <HomeLinkListSkeleton variant="recent" label="Recent links" />
      ) : error ? (
        <DashboardNotice tone="error" title="Could not load links">
          {errorMessage(error)}
        </DashboardNotice>
      ) : ids.length === 0 ? (
        <DashboardNotice title="No links yet">Links you shorten show here with their clicks.</DashboardNotice>
      ) : (
        <HomeLinkList variant="recent" aria-label="Recent links">
          {ids.map((id) => (
            <HomeRecentLink key={id} id={id} peak={peak} />
          ))}
        </HomeLinkList>
      )}
    </DashboardCard>
  )
}
