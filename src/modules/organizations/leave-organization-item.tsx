import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ListItem } from '@/components/ui/list-item'
import { ListItemActions } from '@/components/ui/list-item-actions'
import { ListItemContent } from '@/components/ui/list-item-content'
import { ListItemDescription } from '@/components/ui/list-item-description'
import { ListItemTitle } from '@/components/ui/list-item-title'
import { session } from '@/modules/auth/session'
import { LeaveOrganizationDialog } from './leave-organization-dialog'
import { members } from './members'
import { organizations } from './organizations'

// People keep their default organization; an organization's only owner hands ownership over first.
export function LeaveOrganizationItem() {
  const onlyOwner = members.useOnlyOwner()
  const userId = session.useUser()?.id
  const ownDefault = organizations.useCurrent().defaultForUserId === userId
  const [open, setOpen] = useState(false)
  const last = onlyOwner !== undefined && onlyOwner.userId === userId
  return (
    <ListItem>
      <ListItemContent>
        <ListItemTitle>Leave organization</ListItemTitle>
        <ListItemDescription>
          {ownDefault
            ? 'You cannot leave your default organization.'
            : last
              ? 'You are its only owner. Make someone else an owner first.'
              : 'You lose access until someone invites you again.'}
        </ListItemDescription>
      </ListItemContent>
      <ListItemActions>
        <Button size="sm" variant="danger" disabled={ownDefault || last} onClick={() => setOpen(true)}>
          Leave
        </Button>
        {open && !ownDefault && <LeaveOrganizationDialog onClose={() => setOpen(false)} />}
      </ListItemActions>
    </ListItem>
  )
}
