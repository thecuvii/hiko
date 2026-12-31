import { useMutation } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { changeDomain } from './change-domain'

// Checks, pauses, resumes or makes a domain the default; a failed check still records what it found.
export function useChangeDomain(id: string) {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: (action: 'check' | 'enable' | 'disable' | 'default') =>
      changeDomain(organizationId, id, action),
    // Domain changes decide which links resolve.
    meta: { organizationId, invalidates: ['domains', 'links'] },
  })
}
