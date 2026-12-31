import { InvitationIcon } from '@/components/icons/invitation-icon'
import { Section } from '@/components/layout/section'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Alert } from '@/components/ui/alert'
import { AlertAction } from '@/components/ui/alert-action'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { List } from '@/components/ui/list'
import { ReceivedInvitationItem } from './received-invitation-item'
import { receivedInvitations } from './received-invitations'

// Pending invitations for the signed-in person, with load and answer errors above them.
export function ReceivedInvitationList() {
  const { ids, error: loadError, isFetching, refetch } = receivedInvitations.useAll()
  const answerError = receivedInvitations.useAnswerError()
  if (!ids.length && !loadError && !answerError) return null
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<InvitationIcon />}>Invitations for you</SectionTitle>
      </SectionHeader>
      {loadError && (
        <Alert>
          <AlertDescription>{errorMessage(loadError)}</AlertDescription>
          <AlertAction>
            <Button disabled={isFetching} onClick={() => void refetch()}>
              Retry
            </Button>
          </AlertAction>
        </Alert>
      )}
      {answerError && (
        <Alert>
          <AlertDescription>{errorMessage(answerError)}</AlertDescription>
        </Alert>
      )}
      {ids.length > 0 && (
        <List aria-label="Invitations for you">
          {ids.map((id) => (
            <ReceivedInvitationItem key={id} id={id} />
          ))}
        </List>
      )}
    </Section>
  )
}
