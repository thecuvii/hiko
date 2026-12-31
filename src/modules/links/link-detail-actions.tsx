import { Badge } from '@/components/ui/badge'
import { organizations } from '@/modules/organizations/organizations'
import { LinkDetailMenu } from './link-detail-menu'
import { LinkQrPopover } from './link-qr-popover'

// The detail page header's actions; people who cannot edit scan the link and see why nothing else is offered.
export function LinkDetailActions({ id, disabled = false }: { id: string; disabled?: boolean }) {
  const canEdit = organizations.useCan('links:write')
  return (
    <>
      <LinkQrPopover id={id} />
      {canEdit ? <LinkDetailMenu id={id} disabled={disabled} /> : <Badge>View only</Badge>}
    </>
  )
}
