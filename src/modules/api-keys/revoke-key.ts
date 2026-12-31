import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const revokeKey = (organizationId: string, id: string) =>
  unwrap(api.organizations({ organizationId }).keys({ id }).delete())
