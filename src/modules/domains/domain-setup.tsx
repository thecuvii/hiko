import { DomainsIcon } from '@/components/icons/domains-icon'
import { Section } from '@/components/layout/section'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Card } from '@/components/ui/card'
import { RelativeTime } from '@/components/ui/relative-time'
import { organizations } from '@/modules/organizations/organizations'
import { domainMethods } from './domain-methods'
import { domains } from './domains'
import { DomainSetupSteps } from './domain-setup-steps'

// How the domain connects, with a live check while setup is incomplete. A connected domain shows the same steps
// as its connection.
export function DomainSetup({ id }: { id: string }) {
  const canEdit = organizations.useCan('domains:write')
  const domain = domains.useOne(id)
  if (!domain) return null
  const settingUp = domain.state === 'setup'
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<DomainsIcon />}>{settingUp ? 'Setup' : 'Connection'}</SectionTitle>
        <SectionDescription>
          {domainMethods[domain.method].label}.{' '}
          {domain.lastCheckedAt ? (
            <>
              Last checked <RelativeTime value={domain.lastCheckedAt} />.
            </>
          ) : (
            'Not checked yet.'
          )}
          {settingUp && canEdit && ' Checking automatically while this page is open.'}
        </SectionDescription>
      </SectionHeader>
      <Card>
        <DomainSetupSteps id={id} />
      </Card>
    </Section>
  )
}
