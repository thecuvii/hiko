import { Effect } from 'effect'
import { AnalyticsShareRepository } from './analytics-share.repository.server'
import { authorizeAnalyticsSharing } from './authorize-analytics-sharing.server'
import { analyticsShareToken } from './analytics-share-token.server'
import type { AnalyticsShareSummary } from './analytics-share'

export const listAnalyticsShares = (env: Cloudflare.Env) =>
  Effect.gen(function* () {
    const actor = yield* authorizeAnalyticsSharing
    const shares = yield* (yield* AnalyticsShareRepository).list(actor.organizationId)
    return yield* Effect.forEach(shares, (share) =>
      Effect.gen(function* () {
        const status = share.revokedAt ? 'revoked' : share.expiresAt <= Date.now() ? 'expired' : 'active'
        const token =
          status === 'active'
            ? yield* analyticsShareToken(env.BETTER_AUTH_SECRET, share.id, actor.organizationId)
            : null
        return {
          id: share.id,
          scope: share.scope,
          window: share.window,
          createdAt: share.createdAt,
          expiresAt: share.expiresAt,
          status,
          url: token ? `${new URL(env.APP_URL).origin}/share/analytics#${token}` : null,
        } satisfies AnalyticsShareSummary
      }),
    )
  })
