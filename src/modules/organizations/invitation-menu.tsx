import { CloseIcon } from '@/components/icons/close-icon'
import { MoreIcon } from '@/components/icons/more-icon'
import { ResendIcon } from '@/components/icons/resend-icon'
import { Button } from '@/components/ui/button'
import { Menu } from '@/components/ui/menu'
import { MenuContent } from '@/components/ui/menu-content'
import { MenuItem } from '@/components/ui/menu-item'
import { MenuTrigger } from '@/components/ui/menu-trigger'
import { invitations } from './invitations'

export function InvitationMenu({ id }: { id: string }) {
  const email = invitations.useOne(id)?.email
  const resend = invitations.useResend(id)
  const cancel = invitations.useCancel(id)
  if (!email) return null
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={`More actions for ${email}`} />}
      >
        <MoreIcon />
      </MenuTrigger>
      <MenuContent align="end">
        <MenuItem icon={<ResendIcon />} disabled={resend.isPending} onClick={() => resend.mutate()}>
          Resend invitation
        </MenuItem>
        <MenuItem
          icon={<CloseIcon />}
          variant="danger"
          disabled={cancel.isPending}
          onClick={() => cancel.mutate()}
        >
          Revoke invitation
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}
