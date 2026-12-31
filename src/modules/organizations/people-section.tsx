import { PersonIcon } from '@/components/icons/person-icon'
import { Section } from '@/components/layout/section'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Alert } from '@/components/ui/alert'
import { AlertAction } from '@/components/ui/alert-action'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { List } from '@/components/ui/list'
import { ListSkeleton } from '@/components/ui/list-skeleton'
import { InvitationListItem } from './invitation-list-item'
import { invitations } from './invitations'
import { MemberListItem } from './member-list-item'
import { members } from './members'
import { organizations } from './organizations'

// Members, followed by people invited by email who have not joined yet.
export function PeopleSection() {
  const canEdit = organizations.useCan('members:write')
  const { ids, isPending, error, isFetching, refetch } = members.useAll()
  const pending = invitations.useAll().ids
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<PersonIcon />}>People</SectionTitle>
        <SectionDescription>
          Everyone with access to this organization, and pending invitations.
        </SectionDescription>
      </SectionHeader>
      {error && (
        <Alert>
          <AlertDescription>{errorMessage(error)}</AlertDescription>
          <AlertAction>
            <Button disabled={isFetching} onClick={() => void refetch()}>
              Retry
            </Button>
          </AlertAction>
        </Alert>
      )}
      {isPending ? (
        <ListSkeleton label="Loading people" media actions={[96, 28]} />
      ) : (
        <List aria-label="People">
          {ids.map((id) => (
            <MemberListItem key={id} id={id} />
          ))}
          {canEdit && pending.map((id) => <InvitationListItem key={id} id={id} />)}
        </List>
      )}
    </Section>
  )
}
