import { DeviceIcon } from '@/components/icons/device-icon'
import { AccountIcon } from '@/components/icons/account-icon'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Section } from '@/components/layout/section'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { ReceivedInvitationList } from '@/modules/organizations/received-invitation-list'
import { AccountNameForm } from './account-name-form'
import { SignOutOthersCard } from './sign-out-others-card'

export function AccountSettings() {
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>Account</PageHeaderTitle>
        </PageHeaderHeading>
      </PageHeader>
      <ReceivedInvitationList />
      <Section>
        <SectionHeader>
          <SectionTitle icon={<AccountIcon />}>Profile</SectionTitle>
          <SectionDescription>How you appear to others in your organizations.</SectionDescription>
        </SectionHeader>
        <AccountNameForm />
      </Section>
      <Section>
        <SectionHeader>
          <SectionTitle icon={<DeviceIcon device="desktop" />}>Sessions</SectionTitle>
        </SectionHeader>
        <SignOutOthersCard />
      </Section>
    </>
  )
}
