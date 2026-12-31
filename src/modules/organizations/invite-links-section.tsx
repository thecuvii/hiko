import { InviteLinkIcon } from '@/components/icons/invite-link-icon'
import { Section } from '@/components/layout/section'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { EmptyStateDescription } from '@/components/ui/empty-state-description'
import { EmptyStateIcon } from '@/components/ui/empty-state-icon'
import { EmptyStateTitle } from '@/components/ui/empty-state-title'
import { List } from '@/components/ui/list'
import { ListSkeleton } from '@/components/ui/list-skeleton'
import { InviteLinkListItem } from './invite-link-list-item'
import { inviteLinks } from './invite-links'
import { organizations } from './organizations'

export function InviteLinksSection() {
  const canEdit = organizations.useCan('members:write')
  const { ids, isPending, error } = inviteLinks.useAll()
  if (!canEdit) return null
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<InviteLinkIcon />}>Invite links</SectionTitle>
        <SectionDescription>Anyone with an active link can join with its role.</SectionDescription>
      </SectionHeader>
      {ids.length ? (
        <List aria-label="Invite links">
          {ids.map((id) => (
            <InviteLinkListItem key={id} id={id} />
          ))}
        </List>
      ) : isPending ? (
        <ListSkeleton label="Loading invite links" rows={2} media actions={[64]} />
      ) : !error ? (
        <Card>
          <EmptyState>
            <EmptyStateIcon>
              <InviteLinkIcon />
            </EmptyStateIcon>
            <EmptyStateTitle>No invite links</EmptyStateTitle>
            <EmptyStateDescription>
              Create one under Invite people to share a way to join.
            </EmptyStateDescription>
          </EmptyState>
        </Card>
      ) : null}
    </Section>
  )
}
