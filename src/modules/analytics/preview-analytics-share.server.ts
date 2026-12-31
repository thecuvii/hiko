import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { authorizeAnalyticsSharing } from './authorize-analytics-sharing.server'
import { analyticsRetention } from './analytics-retention'
import { analyticsShareScope } from './analytics-share-scope.server'
import { analyticsWindow } from './analytics-window'
import type { AnalyticsFilter } from './analytics.schema'

export const previewAnalyticsShare = (filter: AnalyticsFilter) =>
  Effect.gen(function* () {
    const actor = yield* authorizeAnalyticsSharing
    const now = Date.now()
    const window = analyticsWindow(filter, now)
    if (!window) return yield* fail('INVALID_REQUEST', 'Choose a time range within the last 90 days.', 422)
    const scope = yield* analyticsShareScope(actor.organizationId, filter)
    return {
      scope,
      window: { start: window.start, end: window.end, bucket: window.bucket },
      maxExpiresAt: Math.min(now + 30 * 86_400_000, window.start + analyticsRetention),
    }
  })
