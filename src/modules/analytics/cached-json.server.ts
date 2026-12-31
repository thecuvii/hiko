import { Effect } from 'effect'
import { attempt } from '@/server/attempt'
import type { AppError } from '@/server/app-error'
import { diagnoseFailure } from '@/server/diagnose-failure.server'

// Keeps a JSON result in this data center's cache; the key must carry every input, including the organization.
export const cachedJson = <A>(
  key: string,
  seconds: number,
  compute: Effect.Effect<A, AppError>,
  cacheable: (value: A) => boolean,
) =>
  Effect.gen(function* () {
    if (typeof caches === 'undefined') return yield* compute
    const cache = yield* attempt(() => caches.open('analytics'))
    const request = new Request(`https://analytics.cache.internal/${encodeURIComponent(key)}`)
    const hit = yield* attempt(() => cache.match(request)).pipe(
      Effect.catch((error) => diagnoseFailure('analytics.cache.read', error).pipe(Effect.as(undefined))),
    )
    // Parsed without a schema: only this function writes these entries.
    if (hit) return yield* attempt((): Promise<A> => hit.json())
    const value = yield* compute
    if (cacheable(value))
      yield* attempt(() =>
        cache.put(request, Response.json(value, { headers: { 'Cache-Control': `max-age=${seconds}` } })),
      ).pipe(Effect.catch((error) => diagnoseFailure('analytics.cache.write', error)))
    return value
  })
