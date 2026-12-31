import { Effect } from 'effect'
import { decodeHTML, decodeHTMLAttribute } from 'entities'
import { authorize } from '@/modules/auth/authorize.server'
import { assert } from '@/server/assert'
import { AppError } from '@/server/app-error'
import { countRequest } from '@/server/count-request.server'
import { createDb } from '@/server/db.server'
import { readBounded } from '@/server/read-bounded.server'
import { withLogTiming } from '@/server/with-log-timing.server'
import { followPublicRedirects } from './follow-public-redirects.server'
import { localFetchHosts } from './local-fetch-hosts'
import { publicImageUrl } from './public-image-url.server'
import { publicMetadataUrl } from './public-metadata-url'

const unavailable = () =>
  new AppError({
    code: 'METADATA_UNAVAILABLE',
    message: 'The destination preview could not be fetched. Try again or enter a custom preview.',
    status: 503,
  })
const unsafe = () =>
  new AppError({
    code: 'UNSAFE_METADATA_URL',
    message: 'Fetch previews only from public HTTP(S) websites on their default ports, without credentials.',
    status: 400,
  })

// A UTF-8 BOM wins, then the header charset; otherwise the WHATWG prescan reads a <meta> declaration from the first 1024 bytes.
function documentCharset(bytes: Uint8Array, contentType: string) {
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return 'utf-8'
  const declared = /;\s*charset\s*=\s*["']?([\w.:-]+)/i.exec(contentType)?.[1]
  if (declared) return declared
  const prefix = new TextDecoder('windows-1252').decode(bytes.subarray(0, 1024))
  return /<meta\b[^>]*?charset\s*=\s*["']?\s*([\w.:-]+)/i.exec(prefix)?.[1] ?? 'utf-8'
}

// Selectors are not scoped to <head>: the parser does not imply one, and pages may omit it.
async function readDocument(bytes: Uint8Array<ArrayBuffer>, url: URL, charset: string) {
  const tags = new Map<string, string>()
  let title = ''
  let firstTitle = false
  let collectingTitle = false
  let base = url
  let firstBase = false
  await new HTMLRewriter()
    .on('title', {
      element(element) {
        if (firstTitle) return
        firstTitle = collectingTitle = true
        element.onEndTag(() => {
          collectingTitle = false
        })
      },
      text(chunk) {
        if (collectingTitle) title += chunk.text
      },
    })
    .on('meta', {
      element(element) {
        const key = (element.getAttribute('property') ?? element.getAttribute('name') ?? '')
          .toLowerCase()
          .trim()
        const value = decodeHTMLAttribute(element.getAttribute('content') ?? '').trim()
        if (value && !tags.has(key)) tags.set(key, value)
      },
    })
    .on('base[href]', {
      element(element) {
        if (firstBase) return
        firstBase = true
        try {
          base =
            publicMetadataUrl(new URL(decodeHTMLAttribute(element.getAttribute('href') ?? ''), url).href) ??
            url
        } catch {
          base = url
        }
      },
    })
    .transform(new Response(bytes, { headers: { 'content-type': `text/html; charset=${charset}` } }))
    .text()
  return { tags, title, base }
}

async function parseMetadata(bytes: Uint8Array<ArrayBuffer>, url: URL, contentType: string) {
  // Unknown or non-ASCII-compatible encodings are rejected by the parser; read those pages as UTF-8.
  const { tags, title, base } = await readDocument(bytes, url, documentCharset(bytes, contentType)).catch(
    () => readDocument(bytes, url, 'utf-8'),
  )
  const clean = (value: string, limit: number) =>
    value
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, limit)
      .replace(/[\uD800-\uDBFF]$/, '')
  let image: string | null = null
  for (const key of [
    'og:image:secure_url',
    'og:image',
    'og:image:url',
    'twitter:image',
    'twitter:image:src',
  ]) {
    const candidate = tags.get(key)
    if (!candidate) continue
    try {
      image = publicImageUrl(new URL(candidate, base).href)?.href ?? null
    } catch {
      image = null
    }
    if (image) break
  }
  return {
    title: clean(tags.get('og:title') || tags.get('twitter:title') || decodeHTML(title), 200),
    description: clean(
      tags.get('og:description') || tags.get('twitter:description') || tags.get('description') || '',
      500,
    ),
    image,
  }
}

// Editor-only. The initial target must be public and locally trusted;
// every redirect is followed and checked by hand.
export const scrapeLinkMetadata = (destination: string, env: Cloudflare.Env, requestSignal?: AbortSignal) =>
  Effect.gen(function* () {
    const actor = yield* authorize('links:write')
    const initial = publicMetadataUrl(destination.trim())
    yield* assert(!!initial, 'UNSAFE_METADATA_URL', unsafe().message)
    const localHosts = localFetchHosts(env)
    yield* assert(
      !localHosts || localHosts.length > 0,
      'METADATA_UNAVAILABLE',
      'To fetch previews locally, configure trusted hostnames in LINK_METADATA_LOCAL_HOSTS. Otherwise enter a custom preview.',
      503,
    )
    yield* assert(
      !localHosts || localHosts.some((host) => !host.includes('*') && host === initial!.hostname),
      'METADATA_HOST_NOT_ALLOWED',
      'Local preview fetching is restricted to trusted hostnames in LINK_METADATA_LOCAL_HOSTS.',
      403,
    )
    const count = yield* countRequest(createDb(env.DB), `link-metadata:${actor.organizationId}`, 20)
    yield* assert(count <= 20, 'RATE_LIMITED', 'Too many preview requests. Try again in one minute.', 429)
    return yield* Effect.tryPromise({
      try: async (cancel) => {
        const signal = AbortSignal.any([
          cancel,
          AbortSignal.timeout(8000),
          ...(requestSignal ? [requestSignal] : []),
        ])
        const page = await followPublicRedirects(initial!, env, 'text/html', signal)
        if ('refused' in page) {
          if (page.refused === 'unsafe') throw unsafe()
          if (page.refused === 'redirects') throw unavailable()
          throw new AppError({
            code: 'METADATA_HOST_NOT_ALLOWED',
            message:
              'Local preview fetching is restricted to trusted hostnames in LINK_METADATA_LOCAL_HOSTS.',
            status: 403,
          })
        }
        const { response, url } = page
        const contentType = response.headers.get('content-type') ?? ''
        if (!response.ok || contentType.split(';')[0].trim().toLowerCase() !== 'text/html') {
          await response.body?.cancel()
          throw unavailable()
        }
        const bytes = response.body ? await readBounded(response.body, 512 * 1024, signal) : new Uint8Array()
        if (!bytes) throw unavailable()
        signal.throwIfAborted()
        return parseMetadata(bytes, url, contentType)
      },
      catch: (error) => (error instanceof AppError ? error : unavailable()),
    }).pipe(withLogTiming('metadataFetch'))
  })
