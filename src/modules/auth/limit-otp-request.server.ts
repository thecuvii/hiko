import { Effect } from 'effect'
import { assert } from '@/server/assert'
import { attempt } from '@/server/attempt'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { fail } from '@/server/fail'
import { requestNetworkKey } from '@/server/request-network-key.server'

// Normalize equivalent-looking OTP paths before Better Auth's D1 limiter.
export const limitOtpRequest = (request: Request, env: Cloudflare.Env) =>
  Effect.gen(function* () {
    if (request.method !== 'POST') return null
    const path = new URL(request.url).pathname.toLowerCase().replace(/\/+$/, '')
    const operation =
      path === '/api/auth/email-otp/send-verification-otp'
        ? 'otp-send'
        : path === '/api/auth/sign-in/email-otp'
          ? 'otp-sign-in'
          : null
    if (!operation) return null
    const limiter = env.OTP_RATE_LIMITER
    yield* assert(!!limiter, 'UNAVAILABLE', 'Sign-in protection is temporarily unavailable.', 503)
    const key = yield* requestNetworkKey(request, env, operation)
    const result = yield* attempt(
      () => limiter.limit({ key }),
      'Sign-in protection is temporarily unavailable.',
    )
    yield* assert(
      typeof result?.success === 'boolean',
      'UNAVAILABLE',
      'Sign-in protection is temporarily unavailable.',
      503,
    )
    if (!result.success)
      return yield* fail('TOO_MANY_REQUESTS', 'Too many attempts. Wait a minute and try again.', 429)
    return null
  }).pipe(
    Effect.tapError((error) =>
      error.status >= 500 ? diagnoseFailure('auth.otp.limit', error) : Effect.void,
    ),
    // Better Auth's client expects top-level code/message, rather than the management API envelope.
    Effect.catch((error) =>
      Effect.succeed(
        Response.json(
          { code: error.code, message: error.message },
          { status: error.status, headers: error.status === 429 ? { 'Retry-After': '60' } : {} },
        ),
      ),
    ),
  )
