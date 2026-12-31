import { Effect, Option, Schema } from 'effect'
import { linkCacheStatus } from './link-cache-status.server'

const lifetime = 30_000
const encoder = new TextEncoder()
const Envelope = Schema.Struct({ readAt: Schema.Number, key: Schema.String, value: Schema.Unknown })

// Lookups that found no link, such as unknown short codes and paths, kept in the data center's cache: unlike
// KV it has no write quota, so scanners cannot exhaust it, but entries cannot be deleted across data centers.
// Each entry lapses 30 seconds after its D1 read instead, the same bound as cached links.
export const linkMissCache = (open?: () => Promise<Cache>) => {
  const locate = async (hostname: string, parts: readonly string[]) => {
    const key = JSON.stringify(parts)
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(key))).toHex()
    // Keys live under the short host itself; visitors to this path reach the Worker, never the cache.
    return { key, url: `https://${hostname}/.well-known/hiko-miss/${digest}` }
  }
  const bestEffort = <A>(operation: string, work: () => Promise<A>) =>
    Effect.tryPromise({ try: work, catch: () => undefined }).pipe(
      Effect.catch(() => linkCacheStatus(operation, 'unavailable').pipe(Effect.as(undefined))),
    )
  return {
    // Undefined when nothing usable is cached.
    read: <A, I>(hostname: string, parts: readonly string[], schema: Schema.Codec<A, I>) =>
      !open
        ? Effect.succeed(undefined)
        : bestEffort('missRead', async () => {
            const { key, url } = await locate(hostname, parts)
            const response = await (await open()).match(url)
            if (!response) return undefined
            const envelope = Schema.decodeUnknownOption(Envelope)(await response.json())
            if (Option.isNone(envelope)) return undefined
            const { readAt, key: cached, value } = envelope.value
            const now = Date.now()
            if (cached !== key || readAt > now || now >= readAt + lifetime) return undefined
            return Option.getOrUndefined(Schema.decodeUnknownOption(schema)(value))
          }).pipe(
            Effect.tap((value) => (value === undefined ? Effect.void : linkCacheStatus('missRead', 'hit'))),
          ),
    write: <A, I>(
      hostname: string,
      parts: readonly string[],
      schema: Schema.Codec<A, I>,
      value: A,
      readAt: number,
    ) =>
      !open
        ? Effect.void
        : bestEffort('missWrite', async () => {
            // A late fill cannot extend a lookup's lifetime past its original D1 read.
            const seconds = Math.ceil((readAt + lifetime - Date.now()) / 1000)
            if (seconds <= 0) return
            const { key, url } = await locate(hostname, parts)
            const body = JSON.stringify({ readAt, key, value: Schema.encodeSync(schema)(value) })
            await (
              await open()
            ).put(
              url,
              new Response(body, {
                headers: { 'Content-Type': 'application/json', 'Cache-Control': `max-age=${seconds}` },
              }),
            )
          }).pipe(Effect.asVoid),
    invalidate: (hostname: string, parts: readonly string[]) =>
      !open
        ? Effect.void
        : bestEffort('missInvalidate', async () => {
            const { url } = await locate(hostname, parts)
            await (await open()).delete(url)
          }).pipe(Effect.asVoid),
  }
}
