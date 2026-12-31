import { Effect } from 'effect'
import { milliseconds } from 'date-fns'
import { authorize } from '@/modules/auth/authorize.server'
import { LinkRepository } from '@/modules/links/link.repository.server'

const soon = milliseconds({ days: 7 })

// Links that need a look, by kind: those whose destination failed its last check and those that stop
// redirecting soon. Domain failures come from the synced domains.
export const listAttention = Effect.gen(function* () {
  const actor = yield* authorize('links:read')
  const links = yield* LinkRepository
  const [broken, expiring] = yield* Effect.all(
    [links.broken(actor.organizationId), links.expiring(actor.organizationId, Date.now() + soon)],
    { concurrency: 'unbounded' },
  )
  return { broken, expiring }
})
