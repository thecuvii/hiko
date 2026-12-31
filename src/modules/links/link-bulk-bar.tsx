import { useRef, useState } from 'react'
import { ArchiveIcon } from '@/components/icons/archive-icon'
import { CloseIcon } from '@/components/icons/close-icon'
import { CsvIcon } from '@/components/icons/csv-icon'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { DownloadIcon } from '@/components/icons/download-icon'
import { EditIcon } from '@/components/icons/edit-icon'
import { JsonIcon } from '@/components/icons/json-icon'
import { RestoreIcon } from '@/components/icons/restore-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuContent } from '@/components/ui/menu-content'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { ToolbarButton } from '@/components/ui/toolbar-button'
import { useShortcutLabel } from '@/components/ui/use-shortcut-label'
import { organizations } from '@/modules/organizations/organizations'
import { LinkSelectionBar } from '@/modules/links/blocks/link-selection-bar'
import { LinkSelectionBarCount } from '@/modules/links/blocks/link-selection-bar-count'
import { LinkSelectionBarHint } from '@/modules/links/blocks/link-selection-bar-hint'
import { DeleteLinksDialog } from './delete-links-dialog'
import { LinkBulkEditDialog } from './link-bulk-edit-dialog'
import type { LinkRecord } from './link.schema'
import { links } from './links'
import { TagLinksPopover } from './tag-links-popover'

// Floats over the page while links are selected; the delete dialog mounts only when opened. Archiving and
// tagging offer Undo instead of asking; deleting for good is only offered for archived links. onClear also
// takes focus somewhere sensible, since clearing removes the bar.
export function LinkBulkBar({
  selected,
  archived,
  onClear,
}: {
  selected: string[]
  // Whether the list shows archived links, which can be restored or deleted forever.
  archived: boolean
  onClear: () => void
}) {
  const canEdit = organizations.useCan('links:write')
  const change = links.useChange()
  const archive = links.useArchive()
  const exporting = links.useExportSelected()
  const pending = links.useChanging()
  const shortcut = useShortcutLabel('K')
  const [deleting, setDeleting] = useState(false)
  const records = links.useMany(selected)
  const [editing, setEditing] = useState<LinkRecord[] | null>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  if (!canEdit) return null
  return (
    <>
      {selected.length > 0 && (
        <LinkSelectionBar aria-label="Selected links">
          <LinkSelectionBarCount>{selected.length} selected</LinkSelectionBarCount>
          <ToolbarButton
            ref={editButton}
            disabled={pending || selected.length > 100 || records.length !== selected.length}
            render={<Button size="sm" />}
            onClick={() => setEditing(records)}
          >
            <EditIcon />
            Edit destinations
          </ToolbarButton>
          {archived ? (
            <ToolbarButton
              disabled={pending}
              render={<Button size="sm" />}
              onClick={() => {
                change.mutate({ ids: selected, action: 'restore' })
                onClear()
              }}
            >
              <RestoreIcon />
              Restore
            </ToolbarButton>
          ) : (
            <ToolbarButton
              disabled={pending}
              render={<Button size="sm" />}
              onClick={() => {
                archive.archive(selected)
                onClear()
              }}
            >
              <ArchiveIcon />
              Archive
            </ToolbarButton>
          )}
          <TagLinksPopover ids={selected} mode="tag" disabled={pending} />
          <TagLinksPopover ids={selected} mode="untag" disabled={pending} />
          <Menu>
            <MenuTrigger render={<ToolbarButton disabled={pending} render={<Button size="sm" />} />}>
              <DownloadIcon />
              Export
            </MenuTrigger>
            <MenuContent align="center" side="top">
              <MenuItem icon={<CsvIcon />} onClick={() => exporting.mutate({ ids: selected, format: 'csv' })}>
                CSV
              </MenuItem>
              <MenuItem
                icon={<JsonIcon />}
                onClick={() => exporting.mutate({ ids: selected, format: 'json' })}
              >
                JSON
              </MenuItem>
            </MenuContent>
          </Menu>
          {archived && (
            <ToolbarButton
              disabled={pending}
              render={<Button size="sm" variant="danger" />}
              onClick={() => setDeleting(true)}
            >
              <DeleteIcon />
              Delete forever
            </ToolbarButton>
          )}
          <LinkSelectionBarHint>{shortcut} uses selection</LinkSelectionBarHint>
          <ToolbarButton
            render={<Button size="icon-sm" variant="ghost" />}
            aria-label="Clear selection"
            onClick={onClear}
          >
            <CloseIcon />
          </ToolbarButton>
        </LinkSelectionBar>
      )}
      {deleting && (
        <DeleteLinksDialog ids={selected} onClose={() => setDeleting(false)} onDeleted={onClear} />
      )}
      {editing && (
        <LinkBulkEditDialog records={editing} returnFocus={editButton} onClose={() => setEditing(null)} />
      )}
    </>
  )
}
