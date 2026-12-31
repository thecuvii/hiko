import { DeleteIcon } from '@/components/icons/delete-icon'
import { DuplicateIcon } from '@/components/icons/duplicate-icon'
import { EditIcon } from '@/components/icons/edit-icon'
import { ExternalLinkIcon } from '@/components/icons/external-link-icon'
import { MoreIcon } from '@/components/icons/more-icon'
import { RestoreIcon } from '@/components/icons/restore-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuSeparator } from '@/components/ui/menu-separator'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { LinkMenuContent } from './link-menu-content'

// An archived link's actions; a live link offers Archive in place of Restore and Delete forever.
export default function LinkMenuPreview() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More actions for launch" />}>
        <MoreIcon />
      </MenuTrigger>
      <LinkMenuContent align="start">
        <MenuItem icon={<EditIcon />}>Edit</MenuItem>
        <MenuItem icon={<DuplicateIcon />}>Duplicate</MenuItem>
        <MenuItem icon={<ExternalLinkIcon />}>Open short link</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<RestoreIcon />}>Restore</MenuItem>
        <MenuItem icon={<DeleteIcon />} variant="danger">
          Delete forever
        </MenuItem>
      </LinkMenuContent>
    </Menu>
  )
}
