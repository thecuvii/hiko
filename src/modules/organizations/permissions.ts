import { createAccessControl } from 'better-auth/plugins/access'
import type { Statements } from 'better-auth/plugins/access'
import { defaultStatements, ownerAc, adminAc } from 'better-auth/plugins/organization/access'

export const roles = ['owner', 'admin', 'editor', 'viewer'] as const
export type Role = (typeof roles)[number]
// Ownership is granted by promotion, never by invitation.
export const invitableRoles = ['admin', 'editor', 'viewer'] as const satisfies ReadonlyArray<Role>

const appStatements = {
  organization: defaultStatements.organization,
  links: ['read', 'write'],
  domains: ['read', 'write'],
  analytics: ['read', 'share'],
  members: ['read', 'write'],
  keys: ['write'],
  audit: ['read'],
} as const
type AppStatements = typeof appStatements
export type Permission = {
  [Resource in keyof AppStatements]: `${Resource}:${AppStatements[Resource][number]}`
}[keyof AppStatements]

// Widened so permission strings can be checked at runtime; Permission keeps callers typed.
export const accessControl = createAccessControl<Statements>({ ...defaultStatements, ...appStatements })
const viewing = { links: ['read'], domains: ['read'], analytics: ['read'], members: ['read'] }
const managing = {
  links: ['read', 'write'],
  domains: ['read', 'write'],
  analytics: ['read', 'share'],
  members: ['read', 'write'],
  keys: ['write'],
  audit: ['read'],
}
// Owners alone delete the organization; Better Auth ownership rules add managing other owners.
export const authRoles = {
  owner: accessControl.newRole({ ...ownerAc.statements, ...managing }),
  admin: accessControl.newRole({ ...adminAc.statements, ...managing }),
  editor: accessControl.newRole({ ...viewing, links: ['read', 'write'] }),
  viewer: accessControl.newRole(viewing),
}
