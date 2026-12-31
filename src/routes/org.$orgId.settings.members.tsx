import { createFileRoute } from '@tanstack/react-router'
import { MembersPanel } from '@/modules/organizations/members-panel'
import { requirePermission } from '@/modules/organizations/require-permission'

export const Route = createFileRoute('/org/$orgId/settings/members')({
  ssr: false,
  beforeLoad: ({ context, params }) =>
    requirePermission(context.organization.role, 'members:read', params.orgId),
  component: MembersPanel,
})
