import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { LinkDestinationCard } from './link-destination-card'
import { LinkDestinationCardDescription } from './link-destination-card-description'
import { LinkDestinationCardImage } from './link-destination-card-image'
import { LinkDestinationCardText } from './link-destination-card-text'
import { LinkNodePanel } from './link-node-panel'
import { LinkSocialPreviewActions } from './link-social-preview-actions'
import { LinkSocialPreviewThumbnail } from './link-social-preview-thumbnail'
import { LinkSocialPreviewToggle } from './link-social-preview-toggle'
import { LinkSocialPreviewUpload } from './link-social-preview-upload'
import { sampleSocialImage } from './sample-social-image'

// The social preview fields as they open under the bot preview node, with a custom preview and an uploaded image.
export default function LinkSocialPreviewPreview() {
  return (
    <LinkNodePanel aria-label="Social preview">
      <Field>
        <FieldDescription>
          Without a custom preview, social apps follow the destination and use its metadata.
        </FieldDescription>
        <LinkSocialPreviewActions>
          <Button size="sm">Fetch from destination</Button>
          <Button size="sm">Fill empty fields</Button>
        </LinkSocialPreviewActions>
        <LinkDestinationCard aria-label="Destination preview">
          <LinkDestinationCardImage src={sampleSocialImage} />
          <LinkDestinationCardText>
            <strong>Spring launch: everything new in one place</strong>
            <LinkDestinationCardDescription>
              A tour of the features shipping this spring.
            </LinkDestinationCardDescription>
          </LinkDestinationCardText>
        </LinkDestinationCard>
      </Field>
      <Field>
        <LinkSocialPreviewToggle>
          <Checkbox id="preview-custom" defaultChecked />
          <FieldLabel htmlFor="preview-custom">Use a custom social preview</FieldLabel>
        </LinkSocialPreviewToggle>
        <FieldDescription>
          Public metadata for social apps. Your internal title and note are never used.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Preview title</FieldLabel>
        <Input defaultValue="Spring launch" />
      </Field>
      <Field>
        <FieldLabel>Preview image URL</FieldLabel>
        <Input type="url" placeholder="https://example.com/social-card.png" />
        <FieldDescription>Optional. Use a publicly accessible image URL.</FieldDescription>
        <LinkSocialPreviewUpload>
          <Button>Upload image</Button>
          <FieldDescription>PNG, JPEG or WebP, up to 5 MB. Uploaded images are public.</FieldDescription>
          <LinkSocialPreviewThumbnail src={sampleSocialImage} alt="Uploaded social preview" />
        </LinkSocialPreviewUpload>
      </Field>
    </LinkNodePanel>
  )
}
