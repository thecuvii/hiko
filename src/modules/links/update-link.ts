import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { LinkInput } from './link.schema'
import { mutableInput } from './mutable-link-input'

export const updateLink = async (organizationId: string, id: string, input: LinkInput, version: number) =>
  (
    await unwrap(
      api
        .organizations({ organizationId })
        .links({ id })
        .put({ input: mutableInput(input), version }),
    )
  ).item
