import { branchImpact } from './branch-impact'
import { clickRate } from './click-rate'
import type { DraftChange } from './draft-changes'
import { expiryImpact } from './expiry-impact'
import type { RouteShares } from './route-shares'

const everyClick = ['destination', 'password', 'shortLink', 'workflow']

export function linkChangeImpacts({
  changes,
  problem,
  label,
  shares,
  weekly,
}: {
  changes: DraftChange[]
  problem: string | null
  label: string
  shares?: RouteShares
  weekly?: number
}) {
  const ruleImpacts = changes.map((change) => branchImpact(change, shares))
  const impacts = changes.map((change, index) =>
    change.key === 'expiry' ? expiryImpact(change) : ruleImpacts[index],
  )
  const keys = changes.map((change) => change.key)
  const rerouted = keys.some((key) => everyClick.includes(key))
  const estimated = (rerouted && weekly !== undefined) || ruleImpacts.some(Boolean)
  const note = problem
    ? `Check ${problem} before saving`
    : rerouted
      ? weekly === undefined
        ? `Applies to every click on ${label}, click estimates are unavailable right now`
        : `Applies to every click on ${label}, ${clickRate(weekly)}`
      : ruleImpacts.some(Boolean)
        ? 'Each rule’s estimate is its share of the last 7 days of clicks'
        : keys.includes('expiry')
          ? 'An expiry changes what visitors get from that time on'
          : keys.every((key) => ['title', 'tags', 'note'].includes(key))
            ? 'Title, tags and note do not change where clicks go'
            : 'Click estimates are unavailable right now'
  return { impacts, estimated, note }
}
