import { Effect } from 'effect'
import type { LinkRecord } from './link.schema'
import { publicMetadataUrl } from './public-metadata-url'

type Status = NonNullable<LinkRecord['destinationStatus']>

// Missing pages are 404/410 and server errors are 5xx; any other answer means the page is there, even when it
// needs a login or rate-limits us.
const classify = (status: number): Status =>
  status === 404 || status === 410 ? 'missing' : status >= 500 ? 'failing' : 'ok'

const hops = 5

// One bounded look at a destination: HEAD first, then GET without reading the body for servers that refuse
// HEAD. Every hop, redirects included, must be a public HTTP(S) address, like metadata fetching; a destination
// that leaves that space is not checked (null). Network errors and timeouts read as unreachable.
export const probeDestination = (destination: string) =>
  Effect.promise(async (): Promise<Status | null> => {
    const look = async (url: URL, method: 'HEAD' | 'GET'): Promise<Status | null | 'unsupported'> => {
      let current = url
      for (let hop = 0; hop <= hops; hop++) {
        const response = await fetch(current, {
          method,
          redirect: 'manual',
          headers: { 'user-agent': 'Hiko destination check' },
          signal: AbortSignal.timeout(5000),
        })
        await response.body?.cancel()
        if (method === 'HEAD' && response.status === 405) return 'unsupported'
        const location = response.headers.get('location')
        if (response.status < 300 || response.status >= 400 || !location) return classify(response.status)
        const next = publicMetadataUrl(new URL(location, current).href)
        if (!next) return null
        current = next
      }
      return 'unreachable'
    }
    const start = publicMetadataUrl(destination)
    if (!start) return null
    try {
      const status = await look(start, 'HEAD')
      if (status === 'ok') return status
      // A refused HEAD says nothing about the page; a failed GET cannot establish that it is healthy.
      const fallback = status === 'unsupported' ? 'unreachable' : status
      const get = await look(start, 'GET').catch(() => fallback)
      if (get === 'unsupported') return fallback
      return status === 'unsupported' ? get : (get ?? fallback)
    } catch {
      return 'unreachable'
    }
  })
