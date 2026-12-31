import { Checkbox } from '@/components/ui/checkbox'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Text } from '@/components/ui/text'
import { Section } from './section'
import { SectionActions } from './section-actions'
import { SectionDescription } from './section-description'
import { SectionHeader } from './section-header'
import { SectionTitle } from './section-title'

export default function SectionPreview() {
  return (
    <Section>
      <SectionHeader>
        <SectionTitle>Clicks over time</SectionTitle>
        <SectionDescription>Times are in Europe/London.</SectionDescription>
        <SectionActions>
          <Label>
            <Checkbox />
            Include bots
          </Label>
        </SectionActions>
      </SectionHeader>
      <Card>
        <Text>Section content.</Text>
      </Card>
    </Section>
  )
}
