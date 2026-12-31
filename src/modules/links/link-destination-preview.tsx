import { useState } from 'react'
import { LinkDestinationCard } from '@/modules/links/blocks/link-destination-card'
import { LinkDestinationCardText } from '@/modules/links/blocks/link-destination-card-text'
import { LinkDestinationCardDescription } from '@/modules/links/blocks/link-destination-card-description'
import { LinkDestinationCardImage } from '@/modules/links/blocks/link-destination-card-image'
import { LinkDestinationImageStatus } from '@/modules/links/blocks/link-destination-image-status'
import type { LinkPreview } from './link-preview.schema'

// A fetched estimate, not the authored override. Broken remote images must not hide its text.
export function LinkDestinationPreview({ value, bare }: { value: LinkPreview; bare?: boolean }) {
  const [failedImage, setFailedImage] = useState<string | null>(null)
  return (
    <LinkDestinationCard bare={bare} aria-label="Destination preview">
      {value.image && (
        <LinkDestinationCardImage
          src={value.image}
          failed={value.image === failedImage}
          onError={() => setFailedImage(value.image)}
        />
      )}
      <LinkDestinationCardText>
        <strong>{value.title || 'No title found'}</strong>
        {value.description && (
          <LinkDestinationCardDescription>{value.description}</LinkDestinationCardDescription>
        )}
        {value.image && <LinkDestinationImageStatus failed={value.image === failedImage} />}
      </LinkDestinationCardText>
    </LinkDestinationCard>
  )
}
