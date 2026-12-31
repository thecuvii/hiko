// Scraping accepts public DNS hostnames on HTTP(S)'s default ports, never raw IPs or local names.
export function publicMetadataUrl(value: string): URL | null {
  try {
    const url = new URL(value)
    const host = url.hostname.toLowerCase().replace(/\.$/, '')
    if (
      url.href.length > 4096 ||
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.port ||
      !host.includes('.') ||
      /^[\d.]+$/.test(host) ||
      host.includes(':') ||
      /\.(localhost|local|internal|lan|home|test|invalid|example|onion|arpa|alt)$/.test(host)
    )
      return null
    url.hostname = host
    url.hash = ''
    return url
  } catch {
    return null
  }
}
