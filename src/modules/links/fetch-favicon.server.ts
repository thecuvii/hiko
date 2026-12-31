import { Effect, Option } from 'effect'
import { decodeHTMLAttribute } from 'entities'
import { authorize } from '@/modules/auth/authorize.server'
import { attempt } from '@/server/attempt'
import { countRequest } from '@/server/count-request.server'
import { createDb } from '@/server/db.server'
import { diagnoseFailure } from '@/server/diagnose-failure.server'
import { fail } from '@/server/fail'
import { LoggerContext } from '@/server/logger-context.server'
import { readBounded } from '@/server/read-bounded.server'
import { followPublicRedirects } from './follow-public-redirects.server'
import { localFetchHosts } from './local-fetch-hosts'
import { localDemoFavicon } from './local-demo-favicon.server'
import { publicMetadataUrl } from './public-metadata-url'
import { faviconSiteUrl } from './favicon-site-url'

const week = 604_800
const day = 86_400

type Icon = { bytes: Uint8Array<ArrayBuffer>; type: string }
type Miss = 'refused' | 'status' | 'type' | 'size' | 'timeout' | 'network' | 'transient'
const transientStatus = (status: number) =>
  status === 202 || status === 408 || status === 429 || status >= 500
const transientMiss = (miss: Miss) => miss === 'timeout' || miss === 'network' || miss === 'transient'

// Declared icons, best first: sized icons closest to 64px, then unsized icons, then touch icons.
async function pageIcons(bytes: Uint8Array<ArrayBuffer>, url: URL) {
  const found: { href: string; rank: number; distance: number }[] = []
  let base: string | null = null
  await new HTMLRewriter()
    .on('base[href]', {
      element(element) {
        base ??= decodeHTMLAttribute(element.getAttribute('href') ?? '')
      },
    })
    .on('link[rel][href]', {
      element(element) {
        const rel = (element.getAttribute('rel') ?? '').toLowerCase().split(/\s+/)
        const touch = rel.includes('apple-touch-icon') || rel.includes('apple-touch-icon-precomposed')
        if (!touch && !rel.includes('icon')) return
        const sizes = (element.getAttribute('sizes') ?? '')
          .toLowerCase()
          .split(/\s+/)
          .flatMap((size) => {
            if (size === 'any') return [64]
            const width = /^(\d+)x\d+$/.exec(size)?.[1]
            return width ? [Number(width)] : []
          })
        found.push({
          href: decodeHTMLAttribute(element.getAttribute('href') ?? ''),
          rank: touch ? 2 : sizes.length ? 0 : 1,
          distance: sizes.length ? Math.min(...sizes.map((size) => Math.abs(size - 64))) : 0,
        })
      },
    })
    .transform(new Response(bytes, { headers: { 'content-type': 'text/html; charset=utf-8' } }))
    .text()
  return found
    .sort((a, b) => a.rank - b.rank || a.distance - b.distance)
    .flatMap((icon) => {
      try {
        const resolved = publicMetadataUrl(new URL(icon.href, new URL(base ?? url.href, url)).href)
        return resolved ? [resolved] : []
      } catch {
        return []
      }
    })
}

async function fetchIcon(url: URL, env: Cloudflare.Env, signal: AbortSignal): Promise<Icon | Miss> {
  const result = await followPublicRedirects(url, env, 'image/*', signal)
  if ('refused' in result) return 'refused'
  const { response } = result
  const type = (response.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
  if (transientStatus(response.status) || !response.ok) {
    await response.body?.cancel()
    return transientStatus(response.status) ? 'transient' : 'status'
  }
  if (!response.body || !/^image\/[\w.+-]+$/.test(type)) {
    await response.body?.cancel()
    return 'type'
  }
  const bytes = await readBounded(response.body, 64 * 1024, signal)
  return bytes?.byteLength ? { bytes, type } : 'size'
}

// Page discovery and icon requests share cancellation and one five-second budget.
async function findIcon(site: URL, env: Cloudflare.Env, cancel: AbortSignal): Promise<Icon | Miss> {
  const signal = AbortSignal.any([cancel, AbortSignal.timeout(5000)])
  let transient = false
  let declared: URL | undefined
  let origin = site
  try {
    const page = await followPublicRedirects(site, env, 'text/html', signal)
    if ('response' in page) {
      origin = page.url
      transient ||= transientStatus(page.response.status)
      const type = (page.response.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
      const bytes =
        page.response.ok && page.response.body && type === 'text/html'
          ? await readBounded(page.response.body, 512 * 1024, signal)
          : null
      if (!bytes) await page.response.body?.cancel()
      else declared = (await pageIcons(bytes, page.url).catch(() => []))[0]
    }
  } catch {
    if (signal.aborted) return 'timeout'
    transient = true
  }
  const fallback = new URL('/favicon.ico', origin)
  let terminal: Miss = 'refused'
  for (const url of declared && declared.href !== fallback.href ? [declared, fallback] : [fallback]) {
    try {
      const icon = await fetchIcon(url, env, signal)
      if (typeof icon !== 'string') return icon
      terminal = icon
      // An earlier candidate can be temporarily unavailable even when /favicon.ico finally says 404.
      transient ||= transientMiss(icon)
    } catch {
      if (signal.aborted) return 'timeout'
      terminal = 'network'
      transient = true
    }
  }
  return transient ? 'transient' : terminal
}

// Entries are stored with a shared max-age, which the Cache API requires, and handed to browsers as private.
function forBrowser(entry: Response) {
  const headers = new Headers(entry.headers)
  if (!headers.get('Cache-Control')?.includes('no-store'))
    headers.set('Cache-Control', `private, max-age=${entry.ok ? week : day}`)
  headers.set('X-Content-Type-Options', 'nosniff')
  // Third-party SVG must never run script on this origin when opened directly.
  headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox")
  return new Response(entry.body, { status: entry.status, headers })
}

// Site icons are fetched here so viewers never contact third parties. Successful and deterministic missing
// results are cached per organization and host; only fixed outcome labels are logged, never the host.
export const fetchFavicon = (host: string, env: Cloudflare.Env) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:read')
    const demoIcon = localDemoFavicon(host, actor.organizationId, env)
    if (demoIcon)
      return new Response(demoIcon.body, {
        headers: {
          'Content-Type': demoIcon.type,
          'Cache-Control': 'private, no-store',
          'Referrer-Policy': 'no-referrer',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        },
      })
    const site = faviconSiteUrl(host)
    if (!site) return yield* fail('INVALID_HOST', 'Request icons by a lowercase public hostname.')
    const outcome = (label: string) =>
      Effect.flatMap(Effect.serviceOption(LoggerContext), (log) =>
        Effect.sync(() => Option.map(log, (value) => value.set({ favicon: label }))),
      )
    const localHosts = localFetchHosts(env)
    // Not cached: trusting the host later must not wait for a stored miss to expire.
    if (localHosts && !localHosts.includes(host)) {
      yield* outcome('local')
      return forBrowser(
        new Response(null, { status: 404, headers: { 'Cache-Control': 'private, no-store' } }),
      )
    }
    const key = new Request(
      `https://favicons.cache.internal/${encodeURIComponent(actor.organizationId)}/${host}`,
    )
    const cache = yield* attempt(() => caches.open('favicons'))
    const hit = yield* attempt(() => cache.match(key)).pipe(
      Effect.catch((error) => diagnoseFailure('favicon.cache.read', error).pipe(Effect.as(undefined))),
    )
    if (hit) {
      yield* outcome('cached')
      return forBrowser(hit)
    }
    if ((yield* countRequest(createDb(env.DB), `favicon:${actor.organizationId}`, 60)) > 60) {
      yield* outcome('rate-limited')
      return forBrowser(
        new Response(null, { status: 429, headers: { 'Cache-Control': 'private, no-store' } }),
      )
    }
    const icon = yield* Effect.promise((cancel) => findIcon(site, env, cancel))
    yield* outcome(typeof icon === 'string' ? icon : 'fetched')
    if (typeof icon === 'string' && transientMiss(icon))
      return forBrowser(
        new Response(null, { status: 503, headers: { 'Cache-Control': 'private, no-store' } }),
      )
    const entry =
      typeof icon === 'string'
        ? new Response(null, { status: 404, headers: { 'Cache-Control': `max-age=${day}` } })
        : new Response(icon.bytes, {
            headers: { 'Content-Type': icon.type, 'Cache-Control': `max-age=${week}` },
          })
    yield* attempt(() => cache.put(key, entry.clone())).pipe(
      Effect.catch((error) => diagnoseFailure('favicon.cache.write', error)),
    )
    return forBrowser(entry)
  })
