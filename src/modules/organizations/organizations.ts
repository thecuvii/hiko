import { useCreateOrganization } from './use-create-organization'
import { useCurrentOrganization } from './use-current-organization'
import { useDeleteOrganization } from './use-delete-organization'
import { useEnterOrganization } from './use-enter-organization'
import { useHasExamples } from './use-has-examples'
import { useInvitePreview } from './use-invite-preview'
import { useJoinOrganization } from './use-join-organization'
import { useOrganizations } from './use-organizations'
import { usePermission } from './use-permission'
import { useRemoveExamples } from './use-remove-examples'
import { useRenameOrganization } from './use-rename-organization'
import { useWorkspaceData } from './use-workspace-data'

// The only way components read or change organizations.
export const organizations = {
  useAll: useOrganizations,
  useCurrent: useCurrentOrganization,
  useCan: usePermission,
  useEnter: useEnterOrganization,
  useCreate: useCreateOrganization,
  useRename: useRenameOrganization,
  useDelete: useDeleteOrganization,
  usePreview: useInvitePreview,
  useJoin: useJoinOrganization,
  useHasExamples,
  useWorkspaceData,
  useRemoveExamples,
}
