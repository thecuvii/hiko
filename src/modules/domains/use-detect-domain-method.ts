import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { domainMethodQueryOptions } from './domain-method.query'

// Suggests how to connect an address; an empty address asks nothing.
export function useDetectDomainMethod(address: string) {
  return useQuery(domainMethodQueryOptions(useOrganizationId(), address))
}
