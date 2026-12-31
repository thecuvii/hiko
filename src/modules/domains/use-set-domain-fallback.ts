import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { setDomainFallback } from './set-domain-fallback'

// Sets or clears where visitors go when a short link on the domain is unknown or unavailable.
export function useSetDomainFallback(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: (fallbackUrl: string | null) => setDomainFallback(organizationId, id, fallbackUrl),
    meta: { organizationId, invalidates: ['domains'], success: 'Fallback saved.', silent: true },
  })
}
