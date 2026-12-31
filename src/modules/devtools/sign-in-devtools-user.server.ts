import { Effect } from 'effect'
import { applySetCookies, splitSetCookieHeader } from 'better-auth/cookies'
import { createAuth } from '@/modules/auth/auth.server'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import { devtoolsEnabled } from './devtools-enabled'

// Better Auth verifies the identity and membership before any new cookies reach the browser.
export const signInDevtoolsUser = (request: Request, env: Cloudflare.Env, email: string, name: string) =>
  Effect.gen(function* () {
    if (!devtoolsEnabled(env)) return yield* fail('NOT_FOUND', 'This route does not exist.', 404)
    const auth = createAuth(env)
    const otp = yield* attempt(() => auth.api.createVerificationOTP({ body: { email, type: 'sign-in' } }))
    const signedIn = yield* attempt(
      () =>
        auth.api.signInEmailOTP({
          body: { email, otp, name },
          headers: request.headers,
          returnHeaders: true,
        }),
      'Could not sign in to the local demo.',
    )
    const sessionHeaders = new Headers(request.headers)
    sessionHeaders.delete('cookie')
    applySetCookies(sessionHeaders, signedIn.headers.getSetCookie())
    const activated = yield* attempt(
      () =>
        auth.api.setActiveOrganization({
          body: { organizationId: 'demo-northstar' },
          headers: sessionHeaders,
          returnHeaders: true,
        }),
      'Could not activate the local demo workspace.',
    )
    if (activated.response?.id !== 'demo-northstar')
      return yield* fail('DEVTOOLS_FAILED', 'Could not activate the local demo workspace.', 503)
    const cookies = new Map<string, string>()
    for (const cookie of [
      ...signedIn.headers.getSetCookie().flatMap(splitSetCookieHeader),
      ...activated.headers.getSetCookie().flatMap(splitSetCookieHeader),
    ])
      cookies.set(cookie.slice(0, cookie.indexOf('=')), cookie)
    const headers = new Headers()
    for (const cookie of cookies.values()) headers.append('Set-Cookie', cookie)
    return { headers }
  })
