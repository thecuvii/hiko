import { useViewerTimeZone } from '@/modules/analytics/use-viewer-time-zone'
import { useQuery } from '@tanstack/react-query'
import { usePermission } from '@/modules/organizations/use-permission'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { domainTrafficQueryOptions } from './domain-traffic.query'

// Clicks per day over the last 7 days for one domain, with its busiest links, for people who may read
// analytics. Undefined while loading; null when the numbers are unavailable or not theirs to see.
export function useDomainTraffic(id: string) {
  const allowed = usePermission('analytics:read')
  const query = useQuery({
    ...domainTrafficQueryOptions(useOrganizationId(), useViewerTimeZone()),
    enabled: allowed,
  })
  if (!allowed || query.isError) return null
  if (query.isPending) return undefined
  const items = query.data.items
  return items && (items.find((item) => item.id === id) ?? { id, daily: [], perDay: 0, top: [] })
}
