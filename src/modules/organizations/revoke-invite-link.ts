import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const revokeInviteLink = (organizationId: string, id: string) =>
  unwrap(api.organizations({ organizationId })['invite-links']({ id }).delete())
