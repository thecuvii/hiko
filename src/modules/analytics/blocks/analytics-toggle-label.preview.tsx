import { useState } from 'react'
import { Section } from '@/components/layout/section'
import { SectionActions } from '@/components/layout/section-actions'
import { SectionDescription } from '@/components/layout/section-description'
import { SectionHeader } from '@/components/layout/section-header'
import { SectionTitle } from '@/components/layout/section-title'
import { Checkbox } from '@/components/ui/checkbox'
import { AnalyticsToggleLabel } from './analytics-toggle-label'

// The bots option in the header of the clicks-over-time section.
export default function AnalyticsToggleLabelPreview() {
  const [checked, setChecked] = useState(false)
  return (
    <Section>
      <SectionHeader>
        <SectionTitle>Clicks over time</SectionTitle>
        <SectionDescription>
          Times are in Europe/London. 17 bot and link-preview requests are not counted.
        </SectionDescription>
        <SectionActions>
          <AnalyticsToggleLabel>
            <Checkbox checked={checked} onCheckedChange={setChecked} />
            Include bots
          </AnalyticsToggleLabel>
        </SectionActions>
      </SectionHeader>
    </Section>
  )
}
