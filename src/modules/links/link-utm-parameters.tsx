import { matchUtmTemplates } from '@/modules/utm-templates/match-utm-templates'
import { utmTemplates } from '@/modules/utm-templates/utm-templates'
import { LinkUtmParameterList } from './blocks/link-utm-parameter-list'
import { utmEntries } from './utm-entries'

// The UTM parameters of a destination as read-only rows, with the saved templates their values match.
export function LinkUtmParameters({ destination }: { destination: string }) {
  const templates = utmTemplates.useOptions()
  const entries = utmEntries(destination)
  const names = matchUtmTemplates(entries, templates.items).map(({ name }) => name)
  return <LinkUtmParameterList templates={names} entries={entries} />
}
