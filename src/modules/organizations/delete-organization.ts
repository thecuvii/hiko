import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const deleteOrganization = (organizationId: string) =>
  unwrap(api.organizations({ organizationId }).delete())
