import { Effect } from 'effect'
import { authorize } from '@/modules/auth/authorize.server'
import { fail } from '@/server/fail'

export const authorizeAnalyticsSharing = Effect.gen(function* () {
  const actor = yield* authorize('analytics:share')
  if (actor.type !== 'user')
    return yield* fail('FORBIDDEN', 'Sign in as an owner or admin to manage shares.', 403)
  return actor
})
