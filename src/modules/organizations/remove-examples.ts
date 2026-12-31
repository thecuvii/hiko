import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const removeExamples = (organizationId: string) =>
  unwrap(api.organizations({ organizationId }).examples.delete())
