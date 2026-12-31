import { SocialPreviewIcon } from '@/components/icons/social-preview-icon'
import { Text } from '@/components/ui/text'
import { LinkComposerHeading } from './blocks/link-composer-heading'
import { LinkDestinationCardEmpty } from './blocks/link-destination-card-empty'
import { LinkDrawerFrame } from './blocks/link-drawer-frame'
import { LinkDestinationPreview } from './link-destination-preview'
import type { LinkPreview } from './link-preview.schema'

// The card social apps and bots show for the link being composed; people are redirected instead.
export function LinkComposerPreview({
  destination,
  pageError,
  card,
}: {
  destination: string
  // Why the destination's page could not be read, when it could not.
  pageError: string | null
  // The custom preview, or else the destination's own.
  card: LinkPreview | undefined
}) {
  return (
    <>
      <LinkComposerHeading>Social card</LinkComposerHeading>
      <LinkDrawerFrame label="Social card">
        {card ? (
          <LinkDestinationPreview value={card} bare />
        ) : (
          <LinkDestinationCardEmpty icon={<SocialPreviewIcon />}>
            {pageError
              ? `Page details could not be read: ${pageError}`
              : destination.trim()
                ? 'No card yet: page details were not read and there is no custom social preview.'
                : 'Paste a destination to see the card social apps show.'}
          </LinkDestinationCardEmpty>
        )}
      </LinkDrawerFrame>
      <Text size="sm">Bots get this card, people are redirected.</Text>
    </>
  )
}
