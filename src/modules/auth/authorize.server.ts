import { Effect } from 'effect'
import { fail } from '@/server/fail'
import { hasPermission } from '@/modules/organizations/has-permission'
import type { Permission } from '@/modules/organizations/permissions'
import { Actor } from './actor.server'

export const authorize = (permission: Permission) =>
  Effect.gen(function* () {
    const actor = yield* Actor
    if (actor.scopes ? !actor.scopes.includes(permission) : !hasPermission(actor.role, permission)) {
      return yield* fail('FORBIDDEN', 'You do not have permission for this action.', 403)
    }
    return actor
  })
