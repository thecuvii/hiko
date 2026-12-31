import { useCanManageMember } from './use-can-manage-member'
import { useChangeMemberRole } from './use-change-member-role'
import { useLeaveOrganization } from './use-leave-organization'
import { useMember } from './use-member'
import { useMembers } from './use-members'
import { useOnlyOwner } from './use-only-owner'
import { useRemoveMember } from './use-remove-member'

// The only way components read or change members.
export const members = {
  useAll: useMembers,
  useOne: useMember,
  useCanManage: useCanManageMember,
  useOnlyOwner,
  useChangeRole: useChangeMemberRole,
  useRemove: useRemoveMember,
  useLeave: useLeaveOrganization,
}
