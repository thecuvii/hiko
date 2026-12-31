// Cloudflare outages clear by themselves; the next check retries them in five minutes.
export const transientDomainErrors = new Set(['UNAVAILABLE', 'DOMAIN_PROVIDER_UNAVAILABLE'])
