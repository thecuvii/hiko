import { hasPermission } from './has-permission'
import type { Permission } from './permissions'
import { useCurrentOrganization } from './use-current-organization'

// Hides controls the server would reject; the server still authorizes every change.
// Without a permission, any member qualifies.
export function usePermission(permission?: Permission) {
  const role = useCurrentOrganization().role
  return !permission || hasPermission(role, permission)
}
