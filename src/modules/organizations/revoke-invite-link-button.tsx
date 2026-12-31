import { Button } from '@/components/ui/button'
import { inviteLinks } from './invite-links'

export function RevokeInviteLinkButton({ id }: { id: string }) {
  const revoke = inviteLinks.useRevoke(id)
  return (
    <Button size="sm" disabled={revoke.isPending} onClick={() => revoke.mutate()}>
      Revoke
    </Button>
  )
}
