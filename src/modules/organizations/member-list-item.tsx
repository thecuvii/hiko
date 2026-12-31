import { Avatar } from '@/components/ui/avatar'
import { AvatarFallback } from '@/components/ui/avatar-fallback'
import { Badge } from '@/components/ui/badge'
import { initial } from '@/components/ui/initial'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemMedia } from '@/components/ui/list-item-media'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { session } from '@/modules/auth/session'
import { MemberMenu } from './member-menu'
import { MemberRole } from './member-role'
import { members } from './members'

// People are named by their display name, falling back to their email.
export function MemberListItem({ id }: { id: string }) {
  const member = members.useOne(id)
  const self = session.useUser()?.id === member?.userId
  if (!member) return null
  const label = member.name || member.email
  return (
    <ListItem>
      <ListItemMedia>
        <Avatar size="lg">
          <AvatarFallback>{initial(label)}</AvatarFallback>
        </Avatar>
      </ListItemMedia>
      <ListItemContent>
        <ListItemTitle>
          {label}
          {self && <Badge>You</Badge>}
        </ListItemTitle>
        {member.name && member.name !== member.email && (
          <ListItemDescription>{member.email}</ListItemDescription>
        )}
      </ListItemContent>
      <ListItemActions>
        <MemberRole id={id} />
        <MemberMenu id={id} />
      </ListItemActions>
    </ListItem>
  )
}
