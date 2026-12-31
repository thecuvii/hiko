import { WarningIcon } from '@/components/icons/warning-icon'
import { OrganizationIcon } from '@/components/icons/organization-icon'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Section } from '@/components/layout/section'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { List } from '@/components/ui/list'
import { UtmTemplatesSection } from '@/modules/utm-templates/utm-templates-section'
import { DeleteOrganizationItem } from './delete-organization-item'
import { LeaveOrganizationItem } from './leave-organization-item'
import { OrganizationNameForm } from './organization-name-form'

export function OrganizationSettings() {
  return (
    <>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>General</PageHeaderTitle>
        </PageHeaderHeading>
      </PageHeader>
      <Section>
        <SectionHeader>
          <SectionTitle icon={<OrganizationIcon />}>Organization</SectionTitle>
          <SectionDescription>Shown in the sidebar, invitations and the audit log.</SectionDescription>
        </SectionHeader>
        <OrganizationNameForm />
      </Section>
      <UtmTemplatesSection />
      <Section>
        <SectionHeader>
          <SectionTitle icon={<WarningIcon />}>Danger zone</SectionTitle>
        </SectionHeader>
        <List aria-label="Danger zone">
          <LeaveOrganizationItem />
          <DeleteOrganizationItem />
        </List>
      </Section>
    </>
  )
}
