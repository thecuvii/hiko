import { useDomains } from './use-domains'

// Every domain as a filter option, after an "all" choice with an empty value.
export function useDomainOptions(all: string) {
  return [
    { value: '', label: all },
    ...useDomains().items.map((domain) => ({ value: domain.id, label: domain.address })),
  ]
}
