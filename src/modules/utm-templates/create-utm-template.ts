import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

const templates = (organizationId: string) => api.organizations({ organizationId })['utm-templates']

export const createUtmTemplate = (
  organizationId: string,
  input: Parameters<ReturnType<typeof templates>['post']>[0],
) => unwrap(templates(organizationId).post(input))
