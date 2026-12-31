import { analytics } from '@/modules/analytics/analytics'
import { organizations } from '@/modules/organizations/organizations'
import type { DraftChange } from './draft-changes'
import { linkChangeImpacts } from './link-change-impacts'
import { links } from './links'
import { weeklyClicks } from './weekly-clicks'

// Both save surfaces describe the same bounded traffic estimates without changing the draft.
export function useLinkChangeImpacts(id: string, changes: DraftChange[], problem: string | null) {
  const canRead = organizations.useCan('analytics:read')
  const summary = analytics.useSummary({ range: '7d', linkId: id }, { enabled: canRead })
  const daily = links.useDailyClicks(id)
  const weekly = summary.data?.available ? summary.data.current.visits : weeklyClicks(daily)
  const label = links.useAddress(id)?.label ?? 'this link'
  const shares = analytics.useRouteShares(id, canRead)
  return linkChangeImpacts({ changes, problem, label, shares, weekly })
}
