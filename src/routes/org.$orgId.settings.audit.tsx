import { createFileRoute } from '@tanstack/react-router'
import { requirePermission } from '@/modules/organizations/require-permission'
import { AuditPanel } from '@/modules/audit/audit-panel'
import { auditSearch } from '@/modules/audit/audit-search'

export const Route = createFileRoute('/org/$orgId/settings/audit')({
  validateSearch: auditSearch,
  ssr: false,
  beforeLoad: ({ context, params }) =>
    requirePermission(context.organization.role, 'audit:read', params.orgId),
  component: Page,
})

function Page() {
  const filter = Route.useSearch()
  const navigate = Route.useNavigate()
  return <AuditPanel filter={filter} onChange={(search) => void navigate({ search })} />
}
