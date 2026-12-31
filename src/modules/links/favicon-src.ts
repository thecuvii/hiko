import { faviconSiteUrl } from './favicon-site-url'

const demoHosts = new Set(['northstar.example', 'orbit.example', 'fieldnotes.example'])

// Missing and invalid hosts use the shared fallback, except the exact demo brands below.
export function faviconSrc(organizationId: string, host: string | null): string | null {
  const site = faviconSiteUrl(host)
  // The reserved demo brands still go through authorization and the server's exact local opt-in.
  const hostname =
    organizationId === 'demo-northstar' && host !== null && demoHosts.has(host) ? host : site?.hostname
  return hostname
    ? `/api/organizations/${encodeURIComponent(organizationId)}/favicons/${encodeURIComponent(hostname)}`
    : null
}
