import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const removeLinkAlias = (
  organizationId: string,
  id: string,
  address: { domainId: string; slug: string },
) =>
  unwrap(
    api
      .organizations({ organizationId })
      .links({ id })
      .aliases({ domainId: address.domainId })({ slug: address.slug })
      .delete(),
  )
