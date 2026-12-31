import { createFileRoute } from '@tanstack/react-router'
import { ApiKeysPanel } from '@/modules/api-keys/api-keys-panel'
import { requirePermission } from '@/modules/organizations/require-permission'

export const Route = createFileRoute('/org/$orgId/settings/api-keys')({
  ssr: false,
  beforeLoad: ({ context, params }) =>
    requirePermission(context.organization.role, 'keys:write', params.orgId),
  component: ApiKeysPanel,
})
