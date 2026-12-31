import { useState } from 'react'
import { ImportIcon } from '@/components/icons/import-icon'
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { LinkToolbarTransferButton } from '@/modules/links/blocks/link-toolbar-transfer-button'
import { LinkToolbarTransferLabel } from '@/modules/links/blocks/link-toolbar-transfer-label'
import { organizations } from '@/modules/organizations/organizations'
import { useSyncPending } from '@/modules/sync/use-sync-pending'
import { ImportLinksDialog } from './import-links-dialog'

export function ImportLinksButton() {
  const canEdit = organizations.useCan('links:write')
  const [open, setOpen] = useState(false)
  // Files without a domain column import onto a domain, which the first sync supplies.
  const syncing = useSyncPending()
  if (!canEdit) return null
  return (
    <>
      <ToolbarButton render={<LinkToolbarTransferButton />} disabled={syncing} onClick={() => setOpen(true)}>
        <ImportIcon />
        <LinkToolbarTransferLabel>Import</LinkToolbarTransferLabel>
      </ToolbarButton>
      <ImportLinksDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
