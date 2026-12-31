import { Effect } from 'effect'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'

// Each organization shares a small per-minute budget of assistant requests.
export const limitAssistant = (env: Cloudflare.Env, organizationId: string) =>
  Effect.gen(function* () {
    const limit = yield* attempt(() => env.ASSISTANT_RATE_LIMITER.limit({ key: organizationId }))
    if (!limit.success)
      return yield* fail('RATE_LIMITED', 'Too many assistant requests. Try again in one minute.', 429)
  })
