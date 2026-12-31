import { redirect } from '@tanstack/react-router'
import { hasPermission } from './has-permission'
import type { Permission } from './permissions'

// Settings pages a role cannot use fall back to the general settings page.
export function requirePermission(role: string, permission: Permission, orgId: string) {
  if (!hasPermission(role, permission))
    throw redirect({ to: '/org/$orgId/settings', params: { orgId }, replace: true })
}
