import { useState } from 'react'
import { MoreIcon } from '@/components/icons/more-icon'
import { RemoveMemberIcon } from '@/components/icons/remove-member-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuContent } from '@/components/ui/menu-content'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { session } from '@/modules/auth/session'
import { LeaveOrganizationDialog } from './leave-organization-dialog'
import { members } from './members'
import { organizations } from './organizations'
import { RemoveMemberDialog } from './remove-member-dialog'

// People leave on their own row and remove others they may manage. Default owners and the only owner keep
// their membership, so their own row has no menu.
// Dialogs sit outside the menu so they stay open after it closes.
export function MemberMenu({ id }: { id: string }) {
  const member = members.useOne(id)
  const self = session.useUser()?.id === member?.userId
  const manageable = members.useCanManage(id)
  const onlyOwner = members.useOnlyOwner()?.id === id
  const defaultOwner = member?.userId === organizations.useCurrent().defaultForUserId
  const [confirming, setConfirming] = useState(false)
  if (!member || defaultOwner || !(self || manageable) || (self && onlyOwner)) return null
  const close = () => setConfirming(false)
  return (
    <>
      <Menu>
        <MenuTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label={`More actions for ${member.email}`} />}
        >
          <MoreIcon />
        </MenuTrigger>
        <MenuContent align="end">
          <MenuItem icon={<RemoveMemberIcon />} variant="danger" onClick={() => setConfirming(true)}>
            {self ? 'Leave organization' : 'Remove member'}
          </MenuItem>
        </MenuContent>
      </Menu>
      {confirming &&
        (self ? <LeaveOrganizationDialog onClose={close} /> : <RemoveMemberDialog id={id} onClose={close} />)}
    </>
  )
}
