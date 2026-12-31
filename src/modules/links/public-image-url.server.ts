import { parse } from 'tldts'
import { publicMetadataUrl } from './public-metadata-url'

// Scraped image URLs get no DNS check, yet the editor's browser loads them; require a registrable public domain.
export function publicImageUrl(value: string): URL | null {
  const url = publicMetadataUrl(value)
  if (!url) return null
  const { domain, isIcann } = parse(url.hostname)
  return isIcann && domain ? url : null
}
