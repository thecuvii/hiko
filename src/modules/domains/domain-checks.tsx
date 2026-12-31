import { DomainChecksStrip } from './blocks/domain-checks-strip'
import { DomainChecksSummary } from './blocks/domain-checks-summary'
import { domainCheckSegments } from './domain-check-segments'
import { domainCheckSummary } from './domain-check-summary'
import type { DomainCheckDay } from './domain-view'

const statusLabels = { ok: 'Passed', failed: 'Failed', none: 'No check' }

// Checks since the domain was created, at most the last 30 days, one segment per day. Under a week, a few
// segments would read as a symbol, so the strip gives way to a summary in words.
export function DomainChecks({
  days,
  label,
  view = 'chart',
  wide,
}: {
  days: readonly DomainCheckDay[]
  label: string
  view?: 'chart' | 'table'
  wide?: boolean
}) {
  if (view === 'chart' && days.length < 7)
    return <DomainChecksSummary label={label}>{domainCheckSummary(days)}</DomainChecksSummary>
  return (
    <DomainChecksStrip
      label={label}
      segments={domainCheckSegments(days)}
      statusLabels={statusLabels}
      view={view}
      wide={wide}
    />
  )
}
