import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { InviteLinksSection } from './invite-links-section'
import { InviteMemberButton } from './invite-member-button'
import { PeopleSection } from './people-section'

export function MembersPanel() {
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>Members</PageHeaderTitle>
        </PageHeaderHeading>
        <PageHeaderActions>
          <InviteMemberButton />
        </PageHeaderActions>
      </PageHeader>
      <PeopleSection />
      <InviteLinksSection />
    </>
  )
}
