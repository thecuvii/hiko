import { RecheckIcon } from '@/components/icons/recheck-icon'
import { useState } from 'react'
import { Section } from '@/components/layout/section'
import { SectionActions } from '@/components/layout/section-actions'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Card } from '@/components/ui/card'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { DomainChecks } from './domain-checks'
import { domains } from './domains'

const views = [
  { value: 'chart', label: 'Strip' },
  { value: 'table', label: 'Table' },
] as const

// Each day since the domain was created, up to the last 30 in the viewer's time zone: whether checks passed or
// failed, as a strip or a table.
export function DomainCheckHistory({ id }: { id: string }) {
  const domain = domains.useOne(id)
  const [view, setView] = useState<'chart' | 'table'>('chart')
  if (!domain) return null
  return (
    <Section>
      <SectionHeader>
        <SectionTitle icon={<RecheckIcon />}>Checks</SectionTitle>
        <SectionDescription>Each day since this domain was connected, up to the last 30</SectionDescription>
        <SectionActions>
          <SegmentedControl aria-label="Checks view" options={views} value={view} onValueChange={setView} />
        </SectionActions>
      </SectionHeader>
      <Card>
        <DomainChecks
          label={`Checks for ${domain.address}, last 30 days`}
          days={domain.checks}
          view={view}
          wide
        />
      </Card>
    </Section>
  )
}
