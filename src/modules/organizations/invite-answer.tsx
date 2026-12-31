import { useNavigate } from '@tanstack/react-router'
import { Alert } from '@/components/ui/alert'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import type { Invite } from './fetch-invite-preview'
import { organizations } from './organizations'
import { receivedInvitations } from './received-invitations'
import { InviteAnswerActions } from './blocks/invite-answer-actions'

// Declining an email invitation tells the organization; declining a link just leaves.
export function InviteAnswer({ invite }: { invite: Invite }) {
  const navigate = useNavigate()
  const join = organizations.useJoin()
  const decline = receivedInvitations.useDecline('invitation' in invite ? invite.invitation : '')
  const leave = () => void navigate({ to: '/' })
  const error = join.error ?? decline.error
  return (
    <>
      {error && (
        <Alert>
          <AlertDescription>{errorMessage(error)}</AlertDescription>
        </Alert>
      )}
      <InviteAnswerActions>
        <Button
          disabled={decline.isPending || join.isPending}
          onClick={() => ('token' in invite ? leave() : decline.mutate(undefined, { onSuccess: leave }))}
        >
          Decline
        </Button>
        <Button variant="primary" disabled={join.isPending} onClick={() => join.mutate(invite)}>
          {join.isPending ? 'Joining…' : 'Accept invitation'}
        </Button>
      </InviteAnswerActions>
    </>
  )
}
