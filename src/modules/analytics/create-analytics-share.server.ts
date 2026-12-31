import { Effect, Schema } from 'effect'
import { AppError } from '@/server/app-error'
import { fail } from '@/server/fail'
import { AnalyticsShareInput } from './analytics-share-input.schema'
import { AnalyticsShareRepository } from './analytics-share.repository.server'
import { analyticsRetention } from './analytics-retention'
import { analyticsShareScope } from './analytics-share-scope.server'
import { analyticsWindow } from './analytics-window'
import { authorizeAnalyticsSharing } from './authorize-analytics-sharing.server'

export const createAnalyticsShare = (input: unknown) =>
  Effect.gen(function* () {
    const actor = yield* authorizeAnalyticsSharing
    const { filter, expiresAt } = yield* Schema.decodeUnknownEffect(AnalyticsShareInput)(input, {
      onExcessProperty: 'error',
    }).pipe(
      Effect.mapError(
        () =>
          new AppError({
            code: 'INVALID_REQUEST',
            message: 'Choose valid report filters and an expiration.',
            status: 422,
          }),
      ),
    )
    const now = Date.now()
    const window = analyticsWindow(filter, now)
    if (!window) return yield* fail('INVALID_REQUEST', 'Choose a time range within the last 90 days.', 422)
    if (expiresAt <= now || expiresAt > now + 30 * 86_400_000)
      return yield* fail('INVALID_EXPIRY', 'Choose an expiration in the next 30 days.', 422)
    // Shared reports stop working once their frozen start leaves the 90-day Analytics Engine retention window.
    const retentionEnd = window.start + analyticsRetention
    if (retentionEnd <= now)
      return yield* fail('INVALID_REQUEST', 'Choose a time range within the last 90 days.', 422)
    const effectiveExpiresAt = Math.min(expiresAt, retentionEnd)
    const scope = yield* analyticsShareScope(actor.organizationId, filter)
    const id = crypto.randomUUID()
    yield* (yield* AnalyticsShareRepository).create(
      {
        id,
        organizationId: actor.organizationId,
        filter,
        scope,
        // Freeze the exact report window; never expose the comparison period before it.
        window: { start: window.start, end: window.end, bucket: window.bucket },
        createdAt: now,
        expiresAt: effectiveExpiresAt,
        revokedAt: null,
      },
      actor,
    )
    return { id, expiresAt: effectiveExpiresAt }
  })
