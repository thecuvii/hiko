import { RelativeTime } from '@/components/ui/relative-time'
import { LinkDestinationHealth } from './blocks/link-destination-health'
import { destinationSentence } from './destination-sentence'
import { links } from './links'

// What the last background check of the link's destinations found, when visitors may not reach one.
export function LinkDestinationCheck({ id }: { id: string }) {
  const link = links.useOne(id)
  const status = link?.destinationStatus
  if (!link || !status || status === 'ok') return null
  return (
    <LinkDestinationHealth>
      {destinationSentence(link, status)}
      {link.destinationCheckedAt && (
        <>
          , checked <RelativeTime value={link.destinationCheckedAt} />
        </>
      )}
    </LinkDestinationHealth>
  )
}
