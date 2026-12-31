import type { Role } from './permissions'
import { roleDescriptions } from './role-descriptions'
import { roleLabels } from './role-labels'

// Roles as select options; each explains itself in the list.
export const roleOptions = <R extends Role>(roles: readonly R[]) =>
  roles.map((role) => ({ value: role, label: roleLabels[role], description: roleDescriptions[role] }))
