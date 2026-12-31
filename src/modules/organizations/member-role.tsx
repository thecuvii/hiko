import { Badge } from '@/components/ui/badge'
import { members } from './members'
import { organizations } from './organizations'
import { invitableRoles, roles } from './permissions'
import { roleLabels } from './role-labels'
import { RoleSelect } from './role-select'

// Editable for people who may manage this member; ownership can only be granted by an owner, and the only
// owner keeps the role.
export function MemberRole({ id }: { id: string }) {
  const member = members.useOne(id)
  const manageable = members.useCanManage(id)
  const owner = organizations.useCurrent().role === 'owner'
  const change = members.useChangeRole(id)
  const onlyOwner = members.useOnlyOwner()?.id === id
  if (!member) return null
  if (!manageable || onlyOwner) return <Badge>{roleLabels[member.role]}</Badge>
  return (
    <RoleSelect
      roles={owner ? roles : invitableRoles}
      value={member.role}
      disabled={change.isPending}
      onValueChange={(role) => change.mutate(role)}
      placement="member"
      aria-label={`${member.email} role`}
    />
  )
}
