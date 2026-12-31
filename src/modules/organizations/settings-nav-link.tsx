import { Link } from '@tanstack/react-router'
import { SidebarMenuSubButton } from '@/components/ui/sidebar-menu-sub-button'
import { organizations } from './organizations'
import type { Permission } from './permissions'
import { useOrganizationId } from './use-organization-id'

// A settings sub-page, listed only for roles that may use it.
export function SettingsNavLink({
  to,
  label,
  permission,
}: {
  to:
    | '/org/$orgId/settings'
    | '/org/$orgId/settings/members'
    | '/org/$orgId/settings/api-keys'
    | '/org/$orgId/settings/audit'
    | '/org/$orgId/settings/account'
  label: string
  permission?: Permission
}) {
  const organizationId = useOrganizationId()
  const allowed = organizations.useCan(permission)
  if (!allowed) return null
  return (
    <SidebarMenuSubButton
      render={<Link to={to} params={{ orgId: organizationId }} search={{}} activeOptions={{ exact: true }} />}
    >
      {label}
    </SidebarMenuSubButton>
  )
}
