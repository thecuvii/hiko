import { Effect, Option } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { listRankedLinks } from '@/modules/analytics/list-ranked-links.server'
import type { LinkFilter } from '@/modules/links/link.schema'
import { listLinks } from '@/modules/links/list-links.server'
import { attempt } from './attempt'
import { linkStats } from './link-stats.server'
import { LoggerContext } from './logger-context.server'

// Click counts ride along with links only for callers that may read analytics, keys included when granted.
const canReadAnalytics = Effect.isSuccess(authorize('analytics:read'))

export const readLinks = (
  filter: LinkFilter,
  timeZone: string,
  env: Cloudflare.Env,
  ctx: { waitUntil: (promise: Promise<unknown>) => void },
) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    // Click-based orders rank by analytics before paging; the others page in the database.
    const { result, counted } = yield* Effect.all({
      result:
        filter.sort === 'clicks' || filter.sort === 'change'
          ? listRankedLinks(filter, filter.sort, timeZone)
          : listLinks(filter),
      counted: canReadAnalytics,
    })
    const ids = result.items.map((item) => item.id)
    const log = yield* Effect.serviceOption(LoggerContext)
    const stats = counted
      ? yield* attempt(() => {
          const read = () => linkStats(env, ctx, actor.organizationId, ids, timeZone, filter)
          // Effect can share a scheduler; bind this fiber's logger before the detached job captures it.
          return Option.isSome(log) ? LoggerContext.scope.storage.run(log.value, read) : read()
        })
      : null
    return {
      ids,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
      // Daily clicks summed over every link the filter matches, not only this page.
      clicks: stats?.clicks ?? null,
      // The counts were still being computed; ask again shortly.
      counting: stats?.counting ?? false,
      // A click-based order fell back to newest first.
      unranked: 'unranked' in result && result.unranked,
      // Each listed link's clicks; the records themselves reach clients through sync.
      stats: stats?.stats ?? null,
    }
  })
