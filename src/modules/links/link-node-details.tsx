import { formatDate } from '@/components/ui/format-date'
import { Text } from '@/components/ui/text'
import { LinkDestinationPreview } from './link-destination-preview'
import type { LinkDraft } from './link-draft'
import type { LinkNode } from './link-node'
import { utmParameters } from './utm-parameters'

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })

// What a route node does, or the whole note, for people who cannot edit the link.
export function LinkNodeDetails({
  node,
  rule,
  draft,
}: {
  node: LinkNode
  // The id of the country rule a geo node stands for.
  rule?: string
  draft: LinkDraft
}) {
  switch (node) {
    case 'note':
      return draft.note
        .split('\n')
        .filter((line) => line.trim())
        .map((line, index) => <Text key={index}>{line}</Text>)
    case 'preview':
      return draft.preview ? (
        <>
          <Text>Social apps and other bots get this card; people are redirected</Text>
          <LinkDestinationPreview value={draft.preview} />
        </>
      ) : (
        <Text>Social apps follow the redirect and use the destination's own preview</Text>
      )
    case 'password':
      return <Text>Visitors enter a password before they are redirected</Text>
    case 'expiry':
      return (
        <Text>
          {draft.expiresAt
            ? `Stops redirecting at ${formatDate(draft.expiresAt, true)}; visitors then get a notice`
            : 'Never expires'}
        </Text>
      )
    case 'ios':
      return <Text>iPhone and iPad visitors go to {draft.ios}</Text>
    case 'android':
      return <Text>Android visitors go to {draft.android}</Text>
    case 'geo':
      return draft.geo
        .filter((item) => item.id === rule)
        .map((item) => (
          <Text key={item.id}>
            Visitors from {countryNames.of(item.country) ?? item.country} go to {item.destination}
          </Text>
        ))
    case 'destination': {
      const utm = utmParameters(draft.destination)
      return (
        <>
          <Text>Visitors without a matching rule go to {draft.destination}</Text>
          {utm.length > 0 && <Text>UTM parameters: {utm.join(', ')}</Text>}
        </>
      )
    }
  }
}
