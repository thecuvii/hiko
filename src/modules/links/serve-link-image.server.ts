import { Effect, Option } from 'effect'
import { and, eq } from 'drizzle-orm'
import { createDb } from '@/server/db.server'
import { attempt } from '@/server/attempt'
import { fail } from '@/server/fail'
import { runLoggedJob } from '@/server/run-logged-job.server'
import { LoggerContext } from '@/server/logger-context.server'
import { linkImagePath } from './link-image.schema'
import { linkImageObject } from './link-image-object.table'

// Bounds how long a revoked image can still be served from browser and edge caches.
const cacheControl = 'public, max-age=3600'
const matches = (header: string | null, etag: string) =>
  header === '*' || !!header?.split(',').some((value) => value.trim().replace(/^W\//, '') === etag)

// Private bucket: only active preview objects are public, and only on the management host.
export const serveLinkImage = (
  request: Request,
  env: Cloudflare.Env,
  ctx: { waitUntil: (promise: Promise<unknown>) => void },
) =>
  Effect.gen(function* () {
    if (!['GET', 'HEAD'].includes(request.method))
      return yield* fail('METHOD_NOT_ALLOWED', 'Method not allowed.', 405)
    const url = new URL(request.url)
    const key = url.pathname.slice(linkImagePath.length)
    const bucket = env.LINK_IMAGES
    if (!bucket || !/^previews\/[a-f0-9-]{36}\.(png|jpeg|webp)$/.test(key))
      return yield* fail('NOT_FOUND', 'Image not found.', 404)
    // Keyed by path alone: query strings cannot bypass the cache, and conditional and HEAD requests share the GET entry.
    const cacheKey = new Request(new URL(url.pathname, url.origin))
    const cache = yield* attempt(() => caches.open('link-images'))
    const cached = yield* attempt(() => cache.match(cacheKey))
    const response =
      cached ??
      (yield* Effect.gen(function* () {
        const record = yield* attempt(() =>
          createDb(env.DB)
            .select({ key: linkImageObject.key })
            .from(linkImageObject)
            .where(and(eq(linkImageObject.key, key), eq(linkImageObject.state, 'active')))
            .get(),
        )
        const object = record ? yield* attempt(() => bucket.get(key)) : null
        if (!object) return yield* fail('NOT_FOUND', 'Image not found.', 404)
        const fresh = new Response(object.body, {
          headers: {
            'Content-Type': `image/${key.split('.').at(-1)}`,
            'Content-Length': String(object.size),
            ETag: object.httpEtag,
            'Cache-Control': cacheControl,
            'Content-Security-Policy': "default-src 'none'; sandbox",
          },
        })
        const copy = fresh.clone()
        const parent = yield* Effect.serviceOption(LoggerContext)
        ctx.waitUntil(
          runLoggedJob('link-image.cache.write', () => cache.put(cacheKey, copy), Option.getOrNull(parent)),
        )
        return fresh
      }))
    const etag = response.headers.get('ETag')
    if (etag && matches(request.headers.get('If-None-Match'), etag)) {
      yield* attempt(async () => response.body?.cancel())
      return new Response(null, { status: 304, headers: { ETag: etag, 'Cache-Control': cacheControl } })
    }
    if (request.method === 'GET') return response
    yield* attempt(async () => response.body?.cancel())
    return new Response(null, { headers: response.headers })
  })
