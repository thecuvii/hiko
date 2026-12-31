import { createFileRoute } from '@tanstack/react-router'
import { LinkDetailSkeleton } from '@/modules/links/blocks/link-detail-skeleton'
import { LinkDetail } from '@/modules/links/link-detail'
import { linkAliasesQueryOptions } from '@/modules/links/link-aliases.query'
import {
  analyticsQueryOptions,
  recentClicksQueryOptions,
  routeSharesQueryOptions,
} from '@/modules/analytics/analytics.query'
import { viewerTimeZone } from '@/modules/analytics/viewer-time-zone'
import { RouteError } from '@/components/layout/route-error'
import { hasPermission } from '@/modules/organizations/has-permission'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useSyncStatus } from '@/modules/sync/use-sync-status'

export const Route = createFileRoute('/org/$orgId/links/$linkId')({
  // ?node=default|ios|android opens that destination's node, such as from a "fix destination" action.
  validateSearch: (search: Record<string, unknown>): { node?: 'default' | 'ios' | 'android' } =>
    search.node === 'default' || search.node === 'ios' || search.node === 'android'
      ? { node: search.node }
      : {},
  ssr: false,
  loader: ({ context, params }) => {
    const { queryClient } = context
    const analytics = hasPermission(context.organization.role, 'analytics:read')
    // Earlier addresses and Activity load independently of the editor.
    void queryClient.prefetchQuery(linkAliasesQueryOptions(params.orgId, params.linkId))
    if (analytics) {
      void queryClient.prefetchQuery(
        analyticsQueryOptions(params.orgId, {
          range: '7d',
          linkId: params.linkId,
          previousSeries: true,
          tz: viewerTimeZone(),
        }),
      )
      void queryClient.prefetchQuery(recentClicksQueryOptions(params.orgId, params.linkId))
      void queryClient.prefetchQuery(routeSharesQueryOptions(params.orgId, params.linkId))
    }
  },
  pendingMs: 150,
  pendingMinMs: 100,
  pendingComponent: LinkDetailSkeleton,
  component: Page,
})

function Page() {
  const { linkId } = Route.useParams()
  const { node } = Route.useSearch()
  const { sync } = useOrganizationStore()
  const { ready, error } = useSyncStatus()
  // The page shows the link itself, which the first sync supplies. A loader cannot wait for it: Back renders a
  // cached match while its loader runs again against a reopened store.
  if (!ready && error) return <RouteError error={error} onRetry={() => void sync()} />
  if (!ready) return <LinkDetailSkeleton />
  return <LinkDetail key={linkId} id={linkId} open={node === 'default' ? 'destination' : node} />
}
