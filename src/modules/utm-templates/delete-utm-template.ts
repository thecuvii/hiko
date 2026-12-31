import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const deleteUtmTemplate = (organizationId: string, id: string) =>
  unwrap(api.organizations({ organizationId })['utm-templates']({ id }).delete())
