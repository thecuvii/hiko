import { Context } from 'effect'
import type { Role } from '@/modules/organizations/permissions'

export type ActorInfo = {
  type: 'user' | 'api_key'
  id: string
  // Shown in the audit log.
  name: string
  userId: string | null
  organizationId: string
  role: Role
  scopes: ReadonlyArray<string> | null
  instanceAdmin: boolean
}
export class Actor extends Context.Service<Actor, ActorInfo>()('hiko/Actor') {}
