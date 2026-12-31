import { Effect } from 'effect'
import { assert } from '@/server/assert'
import { attempt } from '@/server/attempt'
import { requestNetworkKey } from '@/server/request-network-key.server'
import { passwordLinkPage } from './password-link-page'

// Shared across short codes on this hostname; rejects before resolution, D1 counters and scrypt.
export const limitPasswordPost = (request: Request, env: Cloudflare.Env) =>
  Effect.gen(function* () {
    if (request.method !== 'POST') return null
    const limiter = env.PASSWORD_POST_RATE_LIMITER
    yield* assert(!!limiter, 'UNAVAILABLE', 'Password protection is temporarily unavailable.', 503)
    const key = yield* requestNetworkKey(request, env, 'password-post')
    const result = yield* attempt(
      () => limiter.limit({ key }),
      'Password protection is temporarily unavailable.',
    )
    yield* assert(
      typeof result?.success === 'boolean',
      'UNAVAILABLE',
      'Password protection is temporarily unavailable.',
      503,
    )
    if (result.success) return null
    const url = new URL(request.url)
    url.searchParams.delete('password')
    url.searchParams.delete('pw')
    return passwordLinkPage(
      `${url.pathname}${url.search}`,
      'Too many attempts. Try again in one minute.',
      429,
    )
  })
