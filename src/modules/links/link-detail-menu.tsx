import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArchiveIcon } from '@/components/icons/archive-icon'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { DuplicateIcon } from '@/components/icons/duplicate-icon'
import { MoreIcon } from '@/components/icons/more-icon'
import { RestoreIcon } from '@/components/icons/restore-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { LinkMenuContent } from './blocks/link-menu-content'
import { DeleteLinksDialog } from './delete-links-dialog'
import { links } from './links'

// A link page's other actions. Archiving acts at once and offers Undo; only an archived link can be
// deleted forever. The dialog sits outside the popup so it stays open after the menu closes.
export function LinkDetailMenu({ id, disabled = false }: { id: string; disabled?: boolean }) {
  const organizationId = useOrganizationId()
  const navigate = useNavigate()
  const composer = links.useComposer()
  const archive = links.useArchive()
  const toggle = links.useArchiveToggle(id)
  const [deleting, setDeleting] = useState(false)
  if (disabled)
    return (
      <Button size="icon" aria-label="More actions" disabled>
        <MoreIcon />
      </Button>
    )
  return (
    <>
      <Menu>
        <MenuTrigger render={<Button size="icon" aria-label="More actions" />}>
          <MoreIcon />
        </MenuTrigger>
        <LinkMenuContent align="end">
          <MenuItem icon={<DuplicateIcon />} onClick={() => composer.open({ duplicateOf: id })}>
            Duplicate
          </MenuItem>
          {toggle.archived ? (
            <>
              <MenuItem icon={<RestoreIcon />} disabled={toggle.pending} onClick={toggle.toggle}>
                Restore
              </MenuItem>
              <MenuSeparator />
              <MenuItem icon={<DeleteIcon />} variant="danger" onClick={() => setDeleting(true)}>
                Delete forever
              </MenuItem>
            </>
          ) : (
            <MenuItem icon={<ArchiveIcon />} disabled={archive.pending} onClick={() => archive.archive([id])}>
              Archive
            </MenuItem>
          )}
        </LinkMenuContent>
      </Menu>
      {deleting && (
        <DeleteLinksDialog
          ids={[id]}
          onClose={() => setDeleting(false)}
          onDeleted={() => void navigate({ to: '/org/$orgId/links', params: { orgId: organizationId } })}
        />
      )}
    </>
  )
}
