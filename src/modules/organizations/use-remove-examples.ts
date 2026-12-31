import { useMutation } from '@tanstack/react-query'
import { removeExamples } from './remove-examples'
import { useOrganizationId } from './use-organization-id'

export function useRemoveExamples() {
  const organizationId = useOrganizationId()
  return useMutation({
    mutationFn: () => removeExamples(organizationId),
    meta: {
      organizationId,
      invalidates: ['domains', 'links', 'analytics'],
      success: 'Example data removed.',
    },
  })
}
