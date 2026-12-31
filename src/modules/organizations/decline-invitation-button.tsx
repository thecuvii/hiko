import { Button } from '@/components/ui/button'
import { receivedInvitations } from './received-invitations'

export function DeclineInvitationButton({ id }: { id: string }) {
  const decline = receivedInvitations.useDecline(id)
  return (
    <Button size="sm" variant="ghost" disabled={decline.isPending} onClick={() => decline.mutate()}>
      Decline
    </Button>
  )
}
