import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const revokeAnalyticsShare = (organizationId: string, id: string) =>
  unwrap(api.organizations({ organizationId }).analytics.shares({ id }).delete())
