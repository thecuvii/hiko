import { Effect } from 'effect'
import { linkClicks } from '@/modules/analytics/link-clicks.server'
import { filteredLinkClicks } from '@/modules/analytics/filtered-link-clicks.server'
import type { LinkFilter } from '@/modules/links/link.schema'
import { serviceLayers } from './service-layers.server'
import { runEffect } from './run-effect.server'
import { runLoggedJob } from './run-logged-job.server'

// Click counts never hold up links: after a short wait the counts finish in the background,
// fill the cache and arrive with the next response; `counting` tells callers to ask again soon. With a
// filter, the daily clicks of every link it matches come along too.
export const linkStats = async (
  env: Cloudflare.Env,
  ctx: { waitUntil: (promise: Promise<unknown>) => void },
  org: string,
  ids: readonly string[],
  timeZone: string,
  filter?: LinkFilter,
) => {
  if (!ids.length && !filter) return { stats: null, clicks: null, counting: false }
  const counting = runLoggedJob('analytics.link-stats', (log) => {
    log.set({ organizationId: org, linkCount: ids.length })
    return runEffect(
      // In turn, so the second read of the daily series hits the cache the first one filled.
      Effect.all({
        items: ids.length ? linkClicks(org, ids, timeZone) : Effect.succeed(null),
        clicks: filter ? filteredLinkClicks(org, filter, timeZone) : Effect.succeed(null),
      }).pipe(Effect.provide(serviceLayers(env))),
    )
  })
  ctx.waitUntil(counting)
  // Timing out this wait leaves the owned job promise running, including cache fill and emission.
  const counts = await runEffect(
    Effect.promise(() => counting).pipe(
      Effect.timeoutOrElse({
        duration: '250 millis',
        orElse: () => Effect.succeed('counting' as const),
      }),
    ),
  )
  if (counts === 'counting') return { stats: null, clicks: null, counting: true }
  return {
    // Each link's clicks in the last 30 days and per day in the viewer's zone.
    stats: counts?.items ?? null,
    clicks: counts?.clicks ?? null,
    counting: false,
  }
}
