import { formatShare } from '@/components/charts/format-share'
import type { RouteShares } from './route-shares'

// One branch's clicks over the window and their share of all the link's clicks; null without data.
export const routeShare = (shares: RouteShares | undefined, outcome: string) => {
  if (!shares?.available || shares.total <= 0) return null
  const visits = shares.outcomes.find((row) => row.outcome === outcome)?.visits ?? 0
  return { visits, fraction: visits / shares.total, label: formatShare(visits, shares.total) }
}
