import { Avatar } from '@/components/ui/avatar'
import { AvatarFallback } from '@/components/ui/avatar-fallback'
import { initial } from '@/components/ui/initial'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemMedia } from '@/components/ui/list-item-media'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { AcceptInvitationButton } from './accept-invitation-button'
import { DeclineInvitationButton } from './decline-invitation-button'
import { isRole } from './is-role'
import { receivedInvitations } from './received-invitations'
import { roleLabels } from './role-labels'

// An invitation to the signed-in person, answered in place.
export function ReceivedInvitationItem({ id }: { id: string }) {
  const invitation = receivedInvitations.useOne(id)
  if (!invitation) return null
  return (
    <ListItem>
      <ListItemMedia>
        <Avatar size="lg">
          <AvatarFallback>{initial(invitation.organizationName)}</AvatarFallback>
        </Avatar>
      </ListItemMedia>
      <ListItemContent>
        <ListItemTitle>{invitation.organizationName}</ListItemTitle>
        {isRole(invitation.role) && (
          <ListItemDescription>Join as {roleLabels[invitation.role]}</ListItemDescription>
        )}
      </ListItemContent>
      <ListItemActions>
        <DeclineInvitationButton id={id} />
        <AcceptInvitationButton id={id} />
      </ListItemActions>
    </ListItem>
  )
}
