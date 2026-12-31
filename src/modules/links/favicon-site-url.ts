import { publicMetadataUrl } from './public-metadata-url'

// The favicon API accepts one normalized public hostname, rather than a URL or an address with credentials.
export function faviconSiteUrl(host: string | null): URL | null {
  if (!host) return null
  const requested = `https://${host}/`
  const site = publicMetadataUrl(requested)
  return site?.hostname === host && site.href === requested ? site : null
}
