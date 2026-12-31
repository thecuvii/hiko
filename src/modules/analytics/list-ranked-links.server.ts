import { Effect } from 'effect'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'
import type { LinkFilter } from '@/modules/links/link.schema'
import { linkPage } from '@/modules/links/link-page'
import { rankLinks } from '@/modules/links/rank-links'
import { Analytics } from './analytics.service.server'

// A page of links in a click-based order: every matching link is ranked by its cached daily clicks before
// paging. Without analytics data, or when Analytics Engine fails, the order falls back to newest first and
// `unranked` says so.
export const listRankedLinks = (filter: LinkFilter, sort: 'clicks' | 'change', timeZone: string) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    yield* authorize('analytics:read')
    const repo = yield* LinkRepository
    const { page, pageSize } = linkPage(filter)
    const { series, ids } = yield* Effect.all(
      {
        series: Effect.flatMap(Analytics, (analytics) =>
          analytics.daily(actor.organizationId, timeZone),
        ).pipe(
          Effect.catch((error) => diagnoseFailure('analytics.link-ranking', error).pipe(Effect.as(null))),
        ),
        ids: repo.matchingIds(actor.organizationId, filter),
      },
      { concurrency: 'unbounded' },
    )
    const shown = rankLinks(ids, series ?? {}, sort).slice((page - 1) * pageSize, page * pageSize)
    const records = new Map(
      (yield* repo.getMany(actor.organizationId, shown)).map((record) => [record.id, record]),
    )
    return {
      items: shown.flatMap((id) => records.get(id) ?? []),
      total: ids.length,
      page,
      pageSize,
      unranked: series === null,
    }
  })
