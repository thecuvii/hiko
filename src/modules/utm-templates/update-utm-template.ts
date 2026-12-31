import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { createUtmTemplate } from './create-utm-template'

export const updateUtmTemplate = (
  organizationId: string,
  id: string,
  version: number,
  input: Parameters<typeof createUtmTemplate>[1],
) => unwrap(api.organizations({ organizationId })['utm-templates']({ id }).put({ input, version }))
