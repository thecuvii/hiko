import { normalizeBasePath } from './normalize-base-path'
import { normalizeHostname } from './normalize-hostname'

// Reads what someone typed as a domain, such as go.example.com or https://example.com/go/, into its hostname
// and path prefix.
export const splitDomainAddress = (value: string) => {
  const address = value.trim().replace(/^[a-z]+:\/\//i, '')
  const slash = address.indexOf('/')
  return slash === -1
    ? { hostname: normalizeHostname(address), basePath: '' }
    : {
        hostname: normalizeHostname(address.slice(0, slash)),
        basePath: normalizeBasePath(address.slice(slash)),
      }
}
