import { localFetchHosts } from './local-fetch-hosts'
import { publicMetadataUrl } from './public-metadata-url'

// Follows at most three redirects by hand, checking every hop before any request for it: a public URL and,
// locally, a trusted hostname. Sends no cookies or credentials; the caller reads the final response.
export async function followPublicRedirects(
  start: URL,
  env: Cloudflare.Env,
  accept: string,
  signal: AbortSignal,
): Promise<{ response: Response; url: URL } | { refused: 'host' | 'unsafe' | 'redirects' }> {
  const localHosts = localFetchHosts(env)
  let url = start
  for (let hop = 0; ; hop++) {
    // Hostnames may parse with a literal `*`; a configured wildcard never matches.
    if (localHosts && !localHosts.some((host) => !host.includes('*') && host === url.hostname))
      return { refused: 'host' }
    const response = await fetch(url, {
      redirect: 'manual',
      signal,
      credentials: 'omit',
      headers: { accept, 'user-agent': `Mozilla/5.0 (compatible; HikoBot/1.0; +${env.APP_URL})` },
    })
    if (![301, 302, 303, 307, 308].includes(response.status)) return { response, url }
    await response.body?.cancel()
    const location = response.headers.get('location')
    if (!location || hop === 3) return { refused: 'redirects' }
    const next = publicMetadataUrl(new URL(location, url).href)
    if (!next) return { refused: 'unsafe' }
    url = next
  }
}
