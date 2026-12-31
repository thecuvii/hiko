import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { Analytics } from './analytics.service.server'
import { rankMovers } from './rank-movers'

// Home shows this many, as many as a tall card holds; the rest are counted and found on the Links page sorted
// by change.
const shown = 10

// The links that moved most over the last 7 complete days from the cached per-link series. Deleted and archived links drop out,
// as on the Links page; the shown ones travel with their 30-day counts, and their records come from sync.
export const listMovers = (timeZone: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('analytics:read')
    const series = yield* (yield* Analytics).daily(actor.organizationId, timeZone)
    if (!series) return { available: false, items: [], scale: { gain: 0, loss: 0 }, total: 0, stats: null }
    const ranked = rankMovers(series)
    const records = yield* (yield* LinkRepository).getMany(
      actor.organizationId,
      ranked.map((mover) => mover.id),
    )
    const live = new Set(records.filter((record) => record.archivedAt === null).map((record) => record.id))
    const movers = ranked.filter((mover) => live.has(mover.id))
    const top = movers.slice(0, shown)
    return {
      available: true,
      // Rising first, the biggest drop last, so the shown changes read as one diverging chart.
      items: [...top]
        .sort((one, other) => other.change - one.change)
        .map(({ id, clicks, previous, change }) => ({ id, clicks, previous, change })),
      // The largest gain and loss shown, which set the chart's shared scale.
      scale: {
        gain: Math.max(0, ...top.map((mover) => mover.change)),
        loss: Math.max(0, ...top.map((mover) => -mover.change)),
      },
      total: movers.length,
      stats: top.map(({ id, daily }) => ({
        id,
        clicks: daily.reduce((sum, visits) => sum + visits, 0),
        daily,
      })),
    }
  })
