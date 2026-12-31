import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const rollKey = (organizationId: string, id: string) =>
  unwrap(api.organizations({ organizationId }).keys({ id }).roll.post({}))
