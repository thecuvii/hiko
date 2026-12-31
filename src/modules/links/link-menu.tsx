import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArchiveIcon } from '@/components/icons/archive-icon'
import { DeleteIcon } from '@/components/icons/delete-icon'
import { DuplicateIcon } from '@/components/icons/duplicate-icon'
import { EditIcon } from '@/components/icons/edit-icon'
import { ExternalLinkIcon } from '@/components/icons/external-link-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { MoreIcon } from '@/components/icons/more-icon'
import { RestoreIcon } from '@/components/icons/restore-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { organizations } from '@/modules/organizations/organizations'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { LinkMenuContent } from './blocks/link-menu-content'
import { DeleteLinksDialog } from './delete-links-dialog'
import { links } from './links'

// A row's actions; people who cannot edit only get ways to look. Archiving offers Undo, so only an archived
// link can be deleted forever, behind a confirmation. The dialog sits outside the popup so it stays open
// after the menu closes, and mounts only when opened.
export function LinkMenu({ id }: { id: string }) {
  const organizationId = useOrganizationId()
  const canEdit = organizations.useCan('links:write')
  const link = links.useOne(id)
  const address = links.useAddress(id)
  const archive = links.useArchive()
  const restore = links.useArchiveToggle(id)
  const composer = links.useComposer()
  const [deleting, setDeleting] = useState(false)
  if (!link || !address) return null
  const archived = link.archivedAt !== null
  const details = <Link to="/org/$orgId/links/$linkId" params={{ orgId: organizationId, linkId: id }} />
  return (
    <>
      <Menu>
        <MenuTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label={`More actions for ${address.label}`} />}
        >
          <MoreIcon />
        </MenuTrigger>
        <LinkMenuContent align="end">
          {canEdit ? (
            <>
              <MenuItem icon={<EditIcon />} render={details}>
                Edit
              </MenuItem>
              <MenuItem icon={<DuplicateIcon />} onClick={() => composer.open({ duplicateOf: id })}>
                Duplicate
              </MenuItem>
            </>
          ) : (
            <MenuItem icon={<LinksIcon />} render={details}>
              Open details
            </MenuItem>
          )}
          {!link.example && (
            <MenuItem
              icon={<ExternalLinkIcon />}
              render={<a href={address.url} target="_blank" rel="noreferrer" />}
            >
              Open short link
            </MenuItem>
          )}
          {canEdit && (
            <>
              <MenuSeparator />
              {archived ? (
                <MenuItem icon={<RestoreIcon />} disabled={restore.pending} onClick={restore.toggle}>
                  Restore
                </MenuItem>
              ) : (
                <MenuItem
                  icon={<ArchiveIcon />}
                  disabled={archive.pending}
                  onClick={() => archive.archive([id])}
                >
                  Archive
                </MenuItem>
              )}
              {archived && (
                <MenuItem icon={<DeleteIcon />} variant="danger" onClick={() => setDeleting(true)}>
                  Delete forever
                </MenuItem>
              )}
            </>
          )}
        </LinkMenuContent>
      </Menu>
      {deleting && <DeleteLinksDialog ids={[id]} onClose={() => setDeleting(false)} />}
    </>
  )
}
