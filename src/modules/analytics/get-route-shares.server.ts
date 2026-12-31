import { Effect } from 'effect'
import { milliseconds } from 'date-fns'
import { authorize } from '@/modules/auth/authorize.server'
import { Analytics } from './analytics.service.server'

const week = milliseconds({ days: 7 })

// How one link's clicks split across its route branches over the last 7 days, for band widths and estimates.
// Visits recorded before branches were tracked carry an empty outcome and belong to no branch, so shares are
// of tracked visits only; counting them in the total would leave every branch short, even one that took all.
export const getRouteShares = (linkId: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    const end = Date.now()
    const rows = yield* (yield* Analytics).outcomes(actor.organizationId, linkId, { start: end - week, end })
    if (!rows) return { available: false, total: 0, hours: 168, outcomes: [] }
    const tracked = rows.filter((row) => row.outcome !== '')
    return {
      available: true,
      total: tracked.reduce((sum, row) => sum + row.visits, 0),
      hours: 168,
      outcomes: tracked.sort((a, b) => b.visits - a.visits),
    }
  })
