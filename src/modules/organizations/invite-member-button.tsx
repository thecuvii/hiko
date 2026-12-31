import { useState } from 'react'
import { InviteIcon } from '@/components/icons/invite-icon'
import { Button } from '@/components/ui/button'
import { InviteMemberDialog } from './invite-member-dialog'
import { organizations } from './organizations'

export function InviteMemberButton() {
  const canEdit = organizations.useCan('members:write')
  const [open, setOpen] = useState(false)
  if (!canEdit) return null
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        <InviteIcon />
        Invite people
      </Button>
      <InviteMemberDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
