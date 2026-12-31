import { Effect } from 'effect'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'

// Purpose-separated signatures let authorized managers copy a share again without storing a bearer secret.
// The credential lives in a URL fragment and POST body, never a request path or query string.
export const analyticsShareToken = (secret: string, id: string, organizationId: string, signature?: string) =>
  Effect.gen(function* () {
    if (!secret) return yield* fail('UNAVAILABLE', 'Sharing is temporarily unavailable.', 503)
    return yield* attempt(async () => {
      const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign', 'verify'],
      )
      const message = new TextEncoder().encode(`hiko:analytics-share:v1:${organizationId}:${id}`)
      if (signature !== undefined)
        return (await crypto.subtle.verify('HMAC', key, Uint8Array.fromHex(signature), message))
          ? `${id}.${signature}`
          : null
      return `${id}.${new Uint8Array(await crypto.subtle.sign('HMAC', key, message)).toHex()}`
    })
  })
