import { InvitationIcon } from '@/components/icons/invitation-icon'
import { Badge } from '@/components/ui/badge'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemMedia } from '@/components/ui/list-item-media'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { RelativeTime } from '@/components/ui/relative-time'
import { InvitationMenu } from './invitation-menu'
import { invitations } from './invitations'
import { isRole } from './is-role'
import { roleLabels } from './role-labels'

// Someone invited by email who has not joined yet.
export function InvitationListItem({ id }: { id: string }) {
  const invitation = invitations.useOne(id)
  if (!invitation) return null
  return (
    <ListItem>
      <ListItemMedia variant="icon">
        <InvitationIcon />
      </ListItemMedia>
      <ListItemContent>
        <ListItemTitle>
          {invitation.email}
          <Badge>Invited</Badge>
        </ListItemTitle>
        <ListItemDescription>
          {invitation.role && isRole(invitation.role) ? roleLabels[invitation.role] : 'Member'} · expires{' '}
          <RelativeTime value={new Date(invitation.expiresAt).getTime()} />
        </ListItemDescription>
      </ListItemContent>
      <ListItemActions>
        <InvitationMenu id={id} />
      </ListItemActions>
    </ListItem>
  )
}
