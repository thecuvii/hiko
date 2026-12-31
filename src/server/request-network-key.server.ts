import { Effect } from 'effect'
import { assert } from './assert'
import { attempt } from './attempt'
import { clientNetwork } from './client-network'
import { hmacHex } from './hmac-hex'

// Only controlled operations and the trusted connecting network enter this opaque key.
export const requestNetworkKey = (request: Request, env: Cloudflare.Env, operation: string) =>
  Effect.gen(function* () {
    yield* assert(
      !!env.BETTER_AUTH_SECRET,
      'UNAVAILABLE',
      'Request protection is temporarily unavailable.',
      503,
    )
    const network = clientNetwork(request.headers.get('cf-connecting-ip') ?? '')
    yield* assert(
      network !== null || env.ENVIRONMENT === 'development',
      'UNAVAILABLE',
      'Request protection is temporarily unavailable.',
      503,
    )
    return yield* attempt(
      () =>
        hmacHex(
          env.BETTER_AUTH_SECRET,
          `hiko-request-limit:${operation}:${new URL(request.url).hostname.toLowerCase()}`,
          network ?? 'unknown',
        ),
      'Request protection is temporarily unavailable.',
    )
  })
