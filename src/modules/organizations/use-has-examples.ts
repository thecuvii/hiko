import { useDomains } from '@/modules/domains/use-domains'

// Example links always sit on an example domain, so the domain marks the whole set.
export function useHasExamples() {
  return useDomains().items.some((domain) => domain.state === 'example')
}
