import { useCurrentOrganization } from './use-current-organization'
import { useMember } from './use-member'
import { usePermission } from './use-permission'

// Default owners keep their membership and role; only owners manage other owners.
export function useCanManageMember(id: string) {
  const organization = useCurrentOrganization()
  const canEdit = usePermission('members:write')
  const member = useMember(id)
  return (
    canEdit &&
    member !== undefined &&
    member.userId !== organization.defaultForUserId &&
    (organization.role === 'owner' || member.role !== 'owner')
  )
}
