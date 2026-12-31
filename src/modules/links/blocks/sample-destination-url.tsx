import { UrlDisplay } from '@/components/ui/url-display/url-display'
import { destinationQueryRules } from '@/modules/links/destination-query-rules'
import { matchUtmTemplates } from '@/modules/utm-templates/match-utm-templates'
import type { UtmField } from '@/modules/utm-templates/utm-fields'
import { DestinationUtmChip } from './destination-utm-chip'
import { sampleUtmTemplates } from './sample-utm-templates'

// A destination as lists show it, for block previews: the UTM chip is static and named after the sample
// templates its values match.
export function SampleDestinationUrl({
  value,
  link,
  templates = sampleUtmTemplates,
}: {
  value: string
  link?: boolean
  templates?: readonly ({ id: string; name: string } & Record<UtmField, string>)[]
}) {
  return (
    <UrlDisplay
      value={value}
      link={link}
      queryRules={destinationQueryRules}
      renderQueryGroup={({ entries }) => (
        <DestinationUtmChip
          entries={entries}
          templates={matchUtmTemplates(entries, templates).map(({ name }) => name)}
        />
      )}
    />
  )
}
