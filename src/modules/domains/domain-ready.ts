// Keep in sync with domainReadyWhere.
export const domainReady = (domain: {
  enabled: boolean
  ownershipVerified: boolean
  provider: string
  providerStatus: string
  dnsStatus: string
  tlsStatus: string
}) =>
  domain.provider !== 'example' &&
  domain.enabled &&
  domain.ownershipVerified &&
  domain.providerStatus === 'active' &&
  (domain.provider === 'cloudflare-route' || (domain.dnsStatus === 'active' && domain.tlsStatus === 'active'))
