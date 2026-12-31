import { useViewerTimeZone } from '@/modules/analytics/use-viewer-time-zone'
import { useQuery } from '@tanstack/react-query'
import { usePermission } from '@/modules/organizations/use-permission'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { domainTrafficQueryOptions } from './domain-traffic.query'

// The busiest of these domains' clicks per day, so their traffic bars share one scale; zero without numbers.
export function useDomainTrafficPeak(ids: readonly string[]) {
  const allowed = usePermission('analytics:read')
  return (
    useQuery({
      ...domainTrafficQueryOptions(useOrganizationId(), useViewerTimeZone()),
      enabled: allowed,
      select: (data) =>
        Math.max(0, ...(data.items ?? []).filter((item) => ids.includes(item.id)).map((item) => item.perDay)),
    }).data ?? 0
  )
}
