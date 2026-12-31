import { isRole } from './is-role'
import { authRoles } from './permissions'
import type { Permission } from './permissions'

export const hasPermission = (role: string, permission: Permission) => {
  const [resource, action] = permission.split(':')
  return isRole(role) && authRoles[role].authorize({ [resource]: [action] }).success
}
