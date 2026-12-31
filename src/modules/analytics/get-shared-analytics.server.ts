import { Effect } from 'effect'
import alpha2To3 from 'countries-list/minimal/countries.2to3.min.json'
import { LinkRepository } from '@/modules/links/link.repository.server'
import { shortLabel } from '@/modules/links/short-label'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { AnalyticsShareRepository } from './analytics-share.repository.server'
import { analyticsShareToken } from './analytics-share-token.server'
import { analyticsShareScope } from './analytics-share-scope.server'
import { Analytics } from './analytics.service.server'
import { analyticsDimensions } from './analytics-dimensions'
import { analyticsRetention } from './analytics-retention'
import { dimensionLabel } from './dimension-label'
import type { SharedAnalytics, SharedAnalyticsReport } from './shared-analytics'

export const getSharedAnalytics = (env: Cloudflare.Env, token: string) =>
  Effect.gen(function* () {
    const match = /^([a-f0-9-]{36})\.([a-f0-9]{64})$/.exec(token)
    if (!match) return { status: 'missing' } satisfies SharedAnalytics
    const repo = yield* AnalyticsShareRepository
    const share = yield* repo.get(match[1])
    if (
      !share ||
      !(yield* analyticsShareToken(env.BETTER_AUTH_SECRET, share.id, share.organizationId, match[2]))
    )
      return { status: 'missing' } satisfies SharedAnalytics
    if (share.revokedAt) return { status: 'revoked' } satisfies SharedAnalytics
    if (share.expiresAt <= Date.now()) return { status: 'expired' } satisfies SharedAnalytics
    const report = yield* Effect.gen(function* () {
      // Removed/moved resources cannot silently turn a narrower report into organization-wide access.
      yield* analyticsShareScope(share.organizationId, share.filter)
      if (share.window.start < Date.now() - analyticsRetention)
        return { status: 'unavailable' } satisfies SharedAnalytics
      const result = yield* (yield* Analytics).summary(share.organizationId, share.filter, {
        ...share.window,
        previous: null,
        fixed: true,
      })
      if (!result.available) return { status: 'unavailable' } satisfies SharedAnalytics
      const identities = yield* (yield* LinkRepository).identities(
        share.organizationId,
        result.breakdowns.linkId.map((item) => item.value),
      )
      const labels = new Map(identities.map((link) => [link.id, shortLabel(link)]))
      // Deliberate allowlist: no IDs, destinations, titles, audit markers, individual visits or prior period.
      return {
        status: 'active',
        scope: share.scope,
        window: share.window,
        expiresAt: share.expiresAt,
        sampled: result.sampled,
        current: { visits: result.current.visits, visitors: result.current.visitors },
        series: result.series.map(({ bucket, visits, visitors }) => ({ bucket, visits, visitors })),
        breakdowns: analyticsDimensions.map((dimension): SharedAnalyticsReport['breakdowns'][number] => {
          if (dimension === 'country') {
            const totals = new Map<string | null, number>()
            for (const item of result.breakdowns.country) {
              const countryCode = Object.hasOwn(alpha2To3, item.value) ? item.value : null
              totals.set(countryCode, (totals.get(countryCode) ?? 0) + item.visits)
            }
            return {
              dimension,
              items: [...totals].map(([countryCode, visits]) => ({
                countryCode,
                label: dimensionLabel(dimension, countryCode ?? ''),
                visits,
              })),
            }
          }
          const totals = new Map<string, number>()
          for (const item of result.breakdowns[dimension]) {
            const label =
              dimension === 'linkId'
                ? (labels.get(item.value) ?? 'Deleted link')
                : dimensionLabel(dimension, item.value)
            // Deleted links share a public label; do not expose internal IDs to distinguish them.
            totals.set(label, (totals.get(label) ?? 0) + item.visits)
          }
          return { dimension, items: [...totals].map(([label, visits]) => ({ label, visits })) }
        }),
      } satisfies SharedAnalytics
    }).pipe(
      Effect.catch((error) =>
        diagnoseFailure('analytics.share.read', error).pipe(Effect.as({ status: 'unavailable' } as const)),
      ),
    )
    // Recheck after provider I/O as well, including cached analytics. Never cache the access decision.
    const current = yield* repo.get(share.id)
    if (!current) return { status: 'missing' } satisfies SharedAnalytics
    if (current.revokedAt) return { status: 'revoked' } satisfies SharedAnalytics
    if (current.expiresAt <= Date.now()) return { status: 'expired' } satisfies SharedAnalytics
    return report
  })
