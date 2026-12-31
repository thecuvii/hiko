import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { AnalyticsShareInput } from './analytics-share-input.schema'

export const createAnalyticsShare = (organizationId: string, input: typeof AnalyticsShareInput.Type) =>
  unwrap(api.organizations({ organizationId }).analytics.shares.post(input))
