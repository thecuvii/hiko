import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const setDomainFallback = (organizationId: string, id: string, fallbackUrl: string | null) =>
  unwrap(api.organizations({ organizationId }).domains({ id }).fallback.put({ fallbackUrl }))
