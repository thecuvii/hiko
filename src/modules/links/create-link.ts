import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { LinkInput } from './link.schema'
import { mutableInput } from './mutable-link-input'

export const createLink = async (organizationId: string, input: LinkInput) =>
  (await unwrap(api.organizations({ organizationId }).links.post(mutableInput(input)))).item
