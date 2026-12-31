import { expect, it } from 'vitest'
import { hasPermission } from '@/modules/organizations/has-permission'
import type { Permission } from '@/modules/organizations/permissions'

const read: Permission[] = ['links:read', 'domains:read', 'analytics:read', 'members:read']
const manage: Permission[] = [
  ...read,
  'links:write',
  'domains:write',
  'members:write',
  'keys:write',
  'audit:read',
  'organization:update',
]
const granted: Record<string, Permission[]> = {
  viewer: read,
  editor: [...read, 'links:write'],
  admin: manage,
  owner: [...manage, 'organization:delete'],
  member: [],
  '': [],
}
const permissions: Permission[] = [...manage, 'organization:delete']

it('grants each role exactly its permissions', () => {
  for (const [role, allowed] of Object.entries(granted))
    for (const permission of permissions)
      expect([role, permission, hasPermission(role, permission)]).toEqual([
        role,
        permission,
        allowed.includes(permission),
      ])
})
