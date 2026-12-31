import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'

export const fetchSyncChanges = (
  organizationId: string,
  since: number,
  full: boolean,
  timeZone: string,
  signal: AbortSignal,
) =>
  unwrap(
    api
      .organizations({ organizationId })
      .sync.get({ query: { since, full, tz: timeZone }, fetch: { signal } }),
  )
