import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const changeDomain = (
  organizationId: string,
  id: string,
  action: 'check' | 'enable' | 'disable' | 'default' | 'delete',
  options: { withLinks?: boolean; background?: boolean } = {},
) =>
  unwrap(
    api
      .organizations({ organizationId })
      .domains({ id })
      .actions.post({ action, ...options }),
  )
