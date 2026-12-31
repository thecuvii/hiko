import type { ReactNode } from 'react'
import { UrlDisplay } from '@/components/ui/url-display/url-display'
import type { UrlQueryEntry } from '@/components/ui/url-display/url-display.types'
import { matchUtmTemplates } from '@/modules/utm-templates/match-utm-templates'
import { utmTemplates } from '@/modules/utm-templates/utm-templates'
import { destinationQueryRules } from './destination-query-rules'

type RenderUtm = (utm: { entries: readonly UrlQueryEntry[]; templates: readonly string[] }) => ReactNode

// A destination on one line, with its campaign parameters folded into a chip the consumer renders. The chip is
// given the names of the saved templates their values match; templates load in the browser, so until they
// arrive, or if they fail, there are none.
export function DestinationUrlDisplay({
  value,
  link,
  renderUtm,
}: {
  value: string
  link?: boolean
  renderUtm: RenderUtm
}) {
  return (
    <UrlDisplay
      value={value}
      link={link}
      queryRules={destinationQueryRules}
      renderQueryGroup={({ entries }) => <DestinationUtm entries={entries} renderUtm={renderUtm} />}
    />
  )
}

// Loads the saved templates only for a destination that has UTM parameters to name them for.
function DestinationUtm({ entries, renderUtm }: { entries: readonly UrlQueryEntry[]; renderUtm: RenderUtm }) {
  const templates = utmTemplates.useOptions()
  return renderUtm({
    entries,
    templates: matchUtmTemplates(entries, templates.items).map(({ name }) => name),
  })
}
