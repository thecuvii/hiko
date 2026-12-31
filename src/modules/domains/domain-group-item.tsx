import { DomainsIcon } from '@/components/icons/domains-icon'
import { RelativeTime } from '@/components/ui/relative-time'
import { useNow } from '@/components/ui/use-now'
import { DomainGroup } from './blocks/domain-group'
import { DomainGroupChecks } from './blocks/domain-group-checks'
import { DomainGroupHeader } from './blocks/domain-group-header'
import { DomainGroupMeta } from './blocks/domain-group-meta'
import { DomainGroupName } from './blocks/domain-group-name'
import { DomainGroupTitle } from './blocks/domain-group-title'
import { DomainPathList } from './blocks/domain-path-list'
import { DomainChecks } from './domain-checks'
import { DomainPathItem } from './domain-path-item'
import { DomainStateLabel } from './domain-state-label'
import { domainStates } from './domain-states'
import type { DomainCheckDay, DomainView } from './domain-view'
import { domains } from './domains'

const urgency = Object.keys(domainStates)

// A hostname with its paths. Its state is its most urgent connection's, and its check history adds up
// every connection's checks per day; a hostname never checked has no history to show.
export function DomainGroupItem({ hostname, ids }: { hostname: string; ids: readonly string[] }) {
  const members = domains.useAll().items.filter((item) => ids.includes(item.id))
  const now = useNow()
  const lead = members.reduce<DomainView | undefined>(
    (worst, item) => (!worst || urgency.indexOf(item.state) < urgency.indexOf(worst.state) ? item : worst),
    undefined,
  )
  if (!lead) return null
  const lastCheckedAt = Math.max(0, ...members.map((item) => item.lastCheckedAt ?? 0))
  return (
    <DomainGroup>
      <DomainGroupHeader>
        <DomainsIcon />
        <DomainGroupTitle>
          <DomainGroupName>{hostname}</DomainGroupName>
          <DomainStateLabel domain={lead} />
        </DomainGroupTitle>
        <DomainGroupMeta>
          {lead.state === 'example' ? (
            'Sample data'
          ) : lead.issue && lead.state !== 'deleting' ? (
            lead.nextCheckAt > now ? (
              <>
                Retry <RelativeTime value={lead.nextCheckAt} />
              </>
            ) : (
              'Retrying shortly'
            )
          ) : lastCheckedAt > 0 ? (
            <>
              Checked <RelativeTime value={lastCheckedAt} />
            </>
          ) : (
            'Not checked yet'
          )}
        </DomainGroupMeta>
        {lastCheckedAt > 0 && (
          <DomainGroupChecks>
            <DomainChecks label={`Checks for ${hostname}, last 30 days`} days={totals(members)} />
          </DomainGroupChecks>
        )}
      </DomainGroupHeader>
      <DomainPathList aria-label={`Paths on ${hostname}`}>
        {members.map((item) => (
          <DomainPathItem key={item.id} id={item.id} hostnameState={lead.state} paths={ids} />
        ))}
      </DomainPathList>
    </DomainGroup>
  )
}

// Connections created on different days have histories of different lengths; the oldest sets the days.
const totals = (members: readonly DomainView[]): DomainCheckDay[] =>
  members
    .reduce(
      (longest, item) => (item.checks.length > longest.length ? item.checks : longest),
      members[0].checks,
    )
    .map(({ day }) => {
      const same = members.flatMap((item) => item.checks.filter((entry) => entry.day === day))
      return {
        day,
        ok: same.reduce((sum, entry) => sum + entry.ok, 0),
        failed: same.reduce((sum, entry) => sum + entry.failed, 0),
        pending: same.reduce((sum, entry) => sum + entry.pending, 0),
      }
    })
