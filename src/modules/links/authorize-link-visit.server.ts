import { Effect } from 'effect'
import type { RequestLogger } from 'evlog'
import { AppError } from '@/server/app-error'
import { assert } from '@/server/assert'
import { attempt } from '@/server/attempt'
import { clientNetwork } from '@/server/client-network'
import { countRequest } from '@/server/count-request.server'
import { createDb } from '@/server/db.server'
import { recordFailure } from '@/server/record-failure.server'
import { withLogTiming } from '@/server/with-log-timing.server'
import { hmacHex } from '@/server/hmac-hex'
import { readBounded } from '@/server/read-bounded.server'
import type { LinkResolution } from './link.repository.server'
import { passwordLinkPage } from './password-link-page'
import { unavailableLinkPage } from './unavailable-link-page'
import { verifyLinkPassword } from './verify-link-password.server'

const lifetime = 3600
const encoder = new TextEncoder()
const formPassword = async (request: Request) => {
  if (!request.body) return ''
  const bytes = await readBounded(request.body, 4096)
  if (!bytes)
    throw new AppError({ code: 'BODY_TOO_LARGE', message: 'The request is too large.', status: 413 })
  const values = new URLSearchParams(new TextDecoder().decode(bytes)).getAll('password')
  return values.length === 1 ? values[0] : ''
}
// Null means an authorized GET/HEAD. Password POSTs only issue a cookie and redirect back to GET.
export const authorizeLinkVisit = (
  request: Request,
  link: LinkResolution,
  // The address visited, an earlier one included, which the form posts back to and the cookie is scoped to.
  path: string,
  env: Cloudflare.Env,
  log: RequestLogger,
) =>
  Effect.gen(function* () {
    const hash = link.passwordHash
    const methods = hash ? ['GET', 'HEAD', 'POST'] : ['GET', 'HEAD']
    if (!methods.includes(request.method)) {
      yield* Effect.sync(() => log.set({ errorCode: 'METHOD_NOT_ALLOWED' }))
      return unavailableLinkPage(405, methods.join(', '))
    }
    if (!hash) return null
    const url = new URL(request.url)
    // Passwords in URLs are never an unlock mechanism and never reach destinations.
    url.searchParams.delete('password')
    url.searchParams.delete('pw')
    const action = `${path}${url.search}`
    const page = (message = '', status = 401) => {
      const response = passwordLinkPage(action, message, status)
      return request.method === 'HEAD' ? new Response(null, response) : response
    }
    const cookieName = `${url.protocol === 'https:' ? '__Secure-' : ''}hiko-link-${link.id}`
    return yield* Effect.gen(function* () {
      yield* assert(
        !!env.BETTER_AUTH_SECRET,
        'UNAVAILABLE',
        'Password protection is temporarily unavailable.',
        503,
      )
      const key = yield* attempt(() =>
        crypto.subtle.importKey(
          'raw',
          encoder.encode(env.BETTER_AUTH_SECRET),
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign', 'verify'],
        ),
      )
      const message = (expiry: string) =>
        encoder.encode(JSON.stringify(['hiko-link-access', url.host, path, link.id, hash, expiry]))
      if (request.method !== 'POST') {
        const token = request.headers
          .get('cookie')
          ?.split(';')
          .map((part) => part.trim())
          .find((part) => part.startsWith(`${cookieName}=`))
          ?.slice(cookieName.length + 1)
        const match = /^(\d{13})\.([a-f0-9]{64})$/.exec(token ?? '')
        const expiry = Number(match?.[1])
        if (match && expiry > Date.now() && expiry <= Date.now() + lifetime * 1000) {
          const signature = Uint8Array.fromHex(match[2])
          if (yield* attempt(() => crypto.subtle.verify('HMAC', key, signature, message(match[1]))))
            return null
        }
        return page()
      }
      yield* assert(
        request.headers.get('origin') === url.origin,
        'INVALID_ORIGIN',
        'Open the link again and submit the password form from its page.',
        403,
      )
      yield* assert(
        request.headers.get('content-type')?.split(';')[0].trim() === 'application/x-www-form-urlencoded',
        'INVALID_CONTENT_TYPE',
        'Submit the password form.',
        415,
      )
      const db = createDb(env.DB)
      const client = yield* attempt(() =>
        hmacHex(
          env.BETTER_AUTH_SECRET,
          link.id,
          clientNetwork(request.headers.get('cf-connecting-ip') ?? '') ?? 'unknown',
        ),
      )
      // A client over its own limit never reaches the shared count, so one client cannot lock others out.
      // About 21 clients guessing at their own limits can still fill the shared count for a minute;
      // that cap bounds distributed guessing and the hashing cost it causes. Unlocked visitors keep access.
      const tooMany = 'Too many attempts. Try again in one minute.'
      if ((yield* countRequest(db, `link-password:${link.id}:${client}`, 5)) > 5) return page(tooMany, 429)
      if ((yield* countRequest(db, `link-password:${link.id}`, 100)) > 100) return page(tooMany, 429)
      const password = yield* attempt(() => formPassword(request))
      if (
        password.length < 8 ||
        password.length > 128 ||
        !(yield* attempt(() => verifyLinkPassword(password, hash)))
      )
        return page('Incorrect password. Try again.')
      const expiry = String(Date.now() + lifetime * 1000)
      const signature = yield* attempt(() => crypto.subtle.sign('HMAC', key, message(expiry)))
      return new Response(null, {
        status: 303,
        headers: {
          Location: action,
          'Set-Cookie': `${cookieName}=${expiry}.${new Uint8Array(signature).toHex()}; Path=${path}; Max-Age=${lifetime}; HttpOnly; SameSite=Lax${url.protocol === 'https:' ? '; Secure' : ''}`,
        },
      })
    }).pipe(
      // Visitors see every failure on the password page, never as an API error; the request log keeps its code.
      Effect.tapError((error) =>
        Effect.sync(() => {
          if (error.status >= 500) recordFailure(log, error)
          log.set({ errorCode: error.code })
        }),
      ),
      withLogTiming('linkAuthorize'),
      Effect.catch((error) => Effect.succeed(page(error.message, error.status))),
    )
  })
