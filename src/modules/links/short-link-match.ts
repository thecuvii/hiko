import { parseShortPath } from '@/modules/domains/parse-short-path'

// The organization's domain and short code a URL points at, such as a short link pasted as a destination.
export function shortLinkMatch<T extends { hostname: string; basePath: string }>(
  value: string,
  domains: ReadonlyArray<T>,
) {
  try {
    const url = new URL(value)
    const path = parseShortPath(url.pathname)
    const domain =
      path && domains.find((item) => item.hostname === url.hostname && item.basePath === path.basePath)
    return path && domain ? { domain, slug: path.slug.toLowerCase() } : null
  } catch {
    return null
  }
}
