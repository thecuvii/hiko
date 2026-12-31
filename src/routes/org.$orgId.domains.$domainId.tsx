import { createFileRoute } from '@tanstack/react-router'
import { RouteError } from '@/components/layout/route-error'
import { DomainDetailSkeleton } from '@/modules/domains/blocks/domain-detail-skeleton'
import { DomainDetail } from '@/modules/domains/domain-detail'
import { domainTrafficQueryOptions } from '@/modules/domains/domain-traffic.query'
import { hasPermission } from '@/modules/organizations/has-permission'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useSyncStatus } from '@/modules/sync/use-sync-status'

export const Route = createFileRoute('/org/$orgId/domains/$domainId')({
  ssr: false,
  loader: ({ context, params }) => {
    if (hasPermission(context.organization.role, 'analytics:read'))
      void context.queryClient.prefetchQuery(domainTrafficQueryOptions(params.orgId))
  },
  pendingComponent: DomainDetailSkeleton,
  component: Page,
})

function Page() {
  const { domainId } = Route.useParams()
  const { sync } = useOrganizationStore()
  const { ready, error } = useSyncStatus()
  // The page shows the domain itself, which the first sync supplies. A loader cannot wait for it: Back renders a
  // cached match while its loader runs again against a reopened store.
  if (!ready && error) return <RouteError error={error} onRetry={() => void sync()} />
  if (!ready) return <DomainDetailSkeleton />
  return <DomainDetail key={domainId} id={domainId} />
}
