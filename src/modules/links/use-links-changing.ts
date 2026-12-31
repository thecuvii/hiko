import { useIsMutating } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { linkKeys } from './links.query'

// Whether a bulk change, import or export is still running, wherever it was started.
export function useLinksChanging() {
  return useIsMutating({ mutationKey: linkKeys.activity(useOrganizationId()) }) > 0
}
