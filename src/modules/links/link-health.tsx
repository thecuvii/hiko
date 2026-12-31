import { useNow } from '@/components/ui/use-now'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { LinkDestinationHealth } from './blocks/link-destination-health'
import { LinkDestinationHealthy } from './blocks/link-destination-healthy'
import { LinksTableNoValue } from './blocks/links-table-no-value'
import { destinationFindings } from './destination-findings'
import { destinationSentence } from './destination-sentence'
import { linkState } from './link-state'
import { links } from './links'

// Why a destination has no finding: the background check skips example and inactive links, and destinations
// outside public addresses; the rest are checked within a few hours.
const unchecked = {
  example: 'Example links are not checked',
  archived: 'Archived links are not checked',
  expired: 'Expired links are not checked',
  private: 'Not checked: not a public address',
  pending: 'Not checked yet',
}

// The links list's health column: a quiet dot for a destination that opened, what the last destination check
// found, or a dash saying why there is no finding. The cell shows the short label; assistive technology reads
// the sentence.
export function LinkHealth({ id }: { id: string }) {
  const link = links.useOne(id)
  const now = useNow()
  if (!link) return null
  const status = link.destinationStatus
  if (status === 'ok') return <LinkDestinationHealthy label="Destination OK" />
  if (status)
    return (
      <LinkDestinationHealth title={destinationSentence(link, status)}>
        <span aria-hidden="true">{destinationFindings[status].short}</span>
        <VisuallyHidden>{destinationSentence(link, status)}</VisuallyHidden>
      </LinkDestinationHealth>
    )
  const state = linkState(link, now)
  const reason =
    unchecked[state === 'active' ? (link.destinationCheckedAt === null ? 'pending' : 'private') : state]
  return <LinksTableNoValue label={reason} />
}
