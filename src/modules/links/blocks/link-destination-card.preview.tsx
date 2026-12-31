import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { space } from '@/styles/tokens.stylex'
import { LinkDestinationCard } from './link-destination-card'
import { LinkDestinationCardDescription } from './link-destination-card-description'
import { LinkDestinationCardImage } from './link-destination-card-image'
import { LinkDestinationCardText } from './link-destination-card-text'
import { sampleSocialImage } from './sample-social-image'

// Fetched previews as the social preview node shows them, with and without a usable image.
export default function LinkDestinationCardPreview() {
  return (
    <Card xstyle={styles.dialog}>
      <LinkDestinationCard aria-label="Destination preview">
        <LinkDestinationCardImage src={sampleSocialImage} />
        <LinkDestinationCardText>
          <strong>Spring launch: everything new in one place</strong>
          <LinkDestinationCardDescription>
            A tour of the features shipping this spring, with videos and docs.
          </LinkDestinationCardDescription>
        </LinkDestinationCardText>
      </LinkDestinationCard>
      <LinkDestinationCard aria-label="Destination preview without an image">
        <LinkDestinationCardText>
          <strong>No title found</strong>
          <LinkDestinationCardDescription>
            The destination image could not be loaded.
          </LinkDestinationCardDescription>
        </LinkDestinationCardText>
      </LinkDestinationCard>
    </Card>
  )
}

// The width of a node panel or the composer's form column.
const styles = stylex.create({
  dialog: { width: 'min(460px, 100%)', padding: space.xl, boxSizing: 'border-box' },
})
