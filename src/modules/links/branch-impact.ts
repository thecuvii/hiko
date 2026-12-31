import { clickRate } from './click-rate'
import type { DraftChange } from './draft-changes'
import { nodeOutcome } from './node-outcome'
import { routeShare } from './route-share'
import type { RouteShares } from './route-shares'

// Rules that serve only part of a link's clicks; other changes touch every click or none.
const branches = ['preview', 'ios', 'android']

// Which clicks a change to one rule touches, from that rule's share of the last 7 days, such as
// "~21% of clicks, about 65 clicks/hour". Null for changes that are not to a rule, and for new rules,
// which have no clicks of their own yet.
export const branchImpact = (change: DraftChange, shares: RouteShares | undefined) => {
  const outcome = nodeOutcome(change.key)
  if (!outcome || !(outcome.startsWith('geo:') || branches.includes(outcome))) return null
  const share = routeShare(shares, outcome)
  if (!share) return null
  if (!share.visits)
    return change.before === 'none' || change.before === 'from destination'
      ? null
      : 'no clicks in the last 7 days'
  return `~${share.label} of clicks, ${clickRate(share.visits)}`
}
