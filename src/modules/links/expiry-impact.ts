import type { DraftChange } from './draft-changes'

// Which clicks an expiry change touches: those after the moment that stops or starts mattering, such as
// "all clicks after 2026-12-31 23:59". Values read "never" or as local times, which sort as text.
export const expiryImpact = (change: DraftChange) => {
  if (change.before === 'never') return `all clicks after ${change.after}`
  if (change.after === 'never') return `all clicks after ${change.before}`
  const [from, to] = [change.before, change.after].sort()
  return `clicks between ${from} and ${to}`
}
