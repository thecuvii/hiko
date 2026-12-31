import { Link } from '@tanstack/react-router'
import { pluralize } from '@/components/ui/pluralize'
import { Skeleton } from '@/components/ui/skeleton'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { DomainPathChevron } from './blocks/domain-path-chevron'
import { DomainPathBadges } from './blocks/domain-path-badges'
import { DomainPathDetail } from './blocks/domain-path-detail'
import { DomainPathLink } from './blocks/domain-path-link'
import { DomainPathRow } from './blocks/domain-path-row'
import { DomainPathTraffic } from './blocks/domain-path-traffic'
import { DomainFailureNotice } from './domain-failure-notice'
import { DomainStateLabel } from './domain-state-label'
import type { DomainState } from './domain-view'
import { domains } from './domains'
import { formatPerDay } from './format-per-day'

// One connection under its hostname: the whole row opens it, and what broke follows right below.
// Its state shows only when it differs from the hostname's. Among several `paths` on its hostname, it hangs
// from the hostname and a bar compares its traffic with the busiest of them.
export function DomainPathItem({
  id,
  hostnameState,
  paths,
}: {
  id: string
  hostnameState: DomainState
  paths: readonly string[]
}) {
  const organizationId = useOrganizationId()
  const domain = domains.useOne(id)
  const traffic = domains.useTraffic(id)
  const peak = domains.useTrafficPeak(paths)
  if (!domain) return null
  const branch = paths.length > 1
  return (
    <>
      <DomainPathRow branch={branch}>
        <DomainPathLink
          aria-label={domain.address}
          render={
            <Link to="/org/$orgId/domains/$domainId" params={{ orgId: organizationId, domainId: id }} />
          }
        >
          {domain.basePath || '/'}
        </DomainPathLink>
        <DomainPathDetail numeric>{pluralize(domain.linkCount, 'link')}</DomainPathDetail>
        <DomainPathTraffic
          share={branch && traffic && peak > 0 ? traffic.perDay / peak : undefined}
          title="Clicks per day, last 7 days"
        >
          {traffic === undefined ? <Skeleton width={40} /> : traffic ? formatPerDay(traffic.perDay) : '—'}
        </DomainPathTraffic>
        <DomainPathBadges>
          {domain.isDefault && <DomainPathDetail>Default</DomainPathDetail>}
          {domain.state !== hostnameState && <DomainStateLabel domain={domain} />}
        </DomainPathBadges>
        <DomainPathChevron />
      </DomainPathRow>
      <DomainFailureNotice id={id} branch={branch} />
    </>
  )
}
