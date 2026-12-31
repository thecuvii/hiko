import { AuditIcon } from '@/components/icons/audit-icon'
import { SectionActions } from '@/components/layout/section-actions'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { TabsPanel } from '@/components/ui/tabs-panel'
import { TabsTab } from '@/components/ui/tabs-tab'
import { organizations } from '@/modules/organizations/organizations'
import { LinkDetailTabs } from './blocks/link-detail-tabs'
import { LinkDetailTabsList } from './blocks/link-detail-tabs-list'
import { LinkHistory } from './link-history'
import { LinkVisits } from './link-visits'

// A link's two timelines in one place: its latest visits and every change made to it. People who cannot read
// analytics see the changes alone.
export function LinkLog({ id }: { id: string }) {
  const canRead = organizations.useCan('analytics:read')
  if (!canRead)
    return (
      <>
        <SectionHeader>
          <SectionTitle icon={<AuditIcon />}>Log</SectionTitle>
        </SectionHeader>
        <LinkHistory id={id} />
      </>
    )
  return (
    <LinkDetailTabs defaultValue="visits">
      <SectionHeader>
        <SectionTitle icon={<AuditIcon />}>Log</SectionTitle>
        <SectionActions>
          <LinkDetailTabsList aria-label="Log">
            <TabsTab value="visits">Visits</TabsTab>
            <TabsTab value="changes">Changes</TabsTab>
          </LinkDetailTabsList>
        </SectionActions>
      </SectionHeader>
      <TabsPanel value="visits">
        <LinkVisits id={id} />
      </TabsPanel>
      <TabsPanel value="changes">
        <LinkHistory id={id} />
      </TabsPanel>
    </LinkDetailTabs>
  )
}
