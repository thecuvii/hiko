import { InviteLinkIcon } from '@/components/icons/invite-link-icon'
import { formatDate } from '@/components/ui/format-date'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemMedia } from '@/components/ui/list-item-media'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { inviteLinks } from './invite-links'
import { isRole } from './is-role'
import { RevokeInviteLinkButton } from './revoke-invite-link-button'
import { roleLabels } from './role-labels'

export function InviteLinkListItem({ id }: { id: string }) {
  const link = inviteLinks.useOne(id)
  if (!link) return null
  return (
    <ListItem>
      <ListItemMedia variant="icon">
        <InviteLinkIcon />
      </ListItemMedia>
      <ListItemContent>
        <ListItemTitle>{isRole(link.role) ? roleLabels[link.role] : link.role}</ListItemTitle>
        <ListItemDescription>Expires {formatDate(link.expiresAt)}</ListItemDescription>
      </ListItemContent>
      <ListItemActions>
        <RevokeInviteLinkButton id={id} />
      </ListItemActions>
    </ListItem>
  )
}
