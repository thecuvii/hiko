import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import type { LinkDestinationChange } from './link-destination-change'
import type { LinkBulkEdit } from './link-bulk-edit'

// Expire gives every link the same expiresAt; null clears it.
export type LinkChange = {
  ids: string[]
  action: 'archive' | 'restore' | 'tag' | 'untag' | 'expire' | 'delete' | 'destination' | 'edit'
  tags?: string[]
  expiresAt?: number | null
  destinations?: LinkDestinationChange[]
  edits?: LinkBulkEdit[]
}
export const changeLinks = async (organizationId: string, change: LinkChange) =>
  (await unwrap(api.organizations({ organizationId }).links.bulk.post(change))).results
