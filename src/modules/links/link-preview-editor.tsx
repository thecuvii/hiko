import { useId } from 'react'
import { Schema } from 'effect'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { LinkSocialPreviewActions } from './blocks/link-social-preview-actions'
import { LinkSocialPreviewToggle } from './blocks/link-social-preview-toggle'
import { LinkDestinationPreview } from './link-destination-preview'
import { LinkImageUploader } from './link-image-uploader'
import { LinkPreview } from './link-preview.schema'
import { links } from './links'

const validImage = Schema.is(LinkPreview.fields.image)

// An explicit fill action preserves authored fields, including an uploaded image.
const fillEmptyFields = (value: LinkPreview, fetched: LinkPreview): LinkPreview => ({
  title: value.title.trim() ? value.title : fetched.title,
  description: value.description.trim() ? value.description : fetched.description,
  image: value.image?.trim() ? value.image : fetched.image,
})

// What the destination shows social apps today, and an optional custom preview that overrides it.
// The destination's metadata is fetched only on request.
export function LinkPreviewEditor({
  destination,
  value,
  onChange,
  protectedLink,
  uploading,
  onUploadingChange,
  onImageChange,
}: {
  destination: string
  value: LinkPreview | null
  onChange: (value: LinkPreview | null) => void
  protectedLink: boolean
  uploading: boolean
  onUploadingChange: (uploading: boolean) => void
  onImageChange: (image: string | null) => void
}) {
  const id = useId()
  const metadata = links.useMetadata(destination)
  const fetched = metadata.data
  const hasMetadata = Boolean(fetched?.title || fetched?.description || fetched?.image)
  const titleInvalid = Boolean(value && !value.title.trim())
  const imageInvalid = Boolean(value?.image?.trim() && !validImage(value.image.trim()))
  return (
    <>
      <Field>
        <FieldDescription>
          Without a custom preview, social apps follow the destination and use its metadata. This fetched
          preview is an estimate; it is not saved until you enable a custom preview
        </FieldDescription>
        <LinkSocialPreviewActions>
          <Button
            size="sm"
            aria-busy={metadata.isFetching || undefined}
            aria-describedby={!metadata.canFetch ? `${id}-source-unavailable` : undefined}
            disabled={!metadata.canFetch || metadata.isFetching}
            onClick={() => metadata.fetch()}
          >
            {metadata.isFetching && <Spinner />}
            Fetch from destination
          </Button>
          {value && fetched && hasMetadata && (
            <Button
              size="sm"
              disabled={uploading || metadata.isFetching}
              onClick={() => onChange(fillEmptyFields(value, fetched))}
            >
              Fill empty fields
            </Button>
          )}
        </LinkSocialPreviewActions>
        {!metadata.canFetch && (
          <FieldDescription id={`${id}-source-unavailable`}>{metadata.unavailableReason}</FieldDescription>
        )}
        {metadata.isFetching && (
          <FieldDescription role="status">
            Reading the rendered destination page… This can take up to a minute.
          </FieldDescription>
        )}
        {metadata.error && (
          <FieldDescription tone="error" role="alert">
            {errorMessage(metadata.error)}
          </FieldDescription>
        )}
        {fetched &&
          !metadata.isFetching &&
          (hasMetadata ? (
            <LinkDestinationPreview value={fetched} />
          ) : (
            <FieldDescription>No preview metadata was found. You can enter custom values</FieldDescription>
          ))}
      </Field>
      <Field>
        <LinkSocialPreviewToggle>
          <Checkbox
            id={`${id}-enabled`}
            checked={value !== null}
            disabled={uploading}
            onCheckedChange={(checked) =>
              onChange(checked ? (fetched ?? { title: '', description: '', image: null }) : null)
            }
          />
          <FieldLabel htmlFor={`${id}-enabled`}>Use a custom social preview</FieldLabel>
        </LinkSocialPreviewToggle>
        <FieldDescription>
          Public metadata for social apps. Your internal title and note are never used
        </FieldDescription>
        {protectedLink && (
          <FieldDescription>
            Preview settings are saved, but password-protected links do not expose them to social apps
          </FieldDescription>
        )}
      </Field>
      {value && (
        <>
          <Field invalid={titleInvalid}>
            <FieldLabel htmlFor={`${id}-title`}>Preview title</FieldLabel>
            <Input
              id={`${id}-title`}
              name="preview-title"
              required
              maxLength={200}
              aria-invalid={titleInvalid || undefined}
              value={value.title}
              onValueChange={(title) => onChange({ ...value, title })}
            />
            {titleInvalid && <FieldDescription tone="error">Enter a preview title</FieldDescription>}
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-description`}>Preview description</FieldLabel>
            <Textarea
              id={`${id}-description`}
              name="preview-description"
              rows={3}
              maxLength={500}
              value={value.description}
              onValueChange={(description) => onChange({ ...value, description })}
            />
          </Field>
          <Field invalid={imageInvalid}>
            <FieldLabel htmlFor={`${id}-image`}>Preview image URL</FieldLabel>
            <Input
              id={`${id}-image`}
              name="preview-image"
              type="url"
              maxLength={4096}
              disabled={uploading}
              aria-invalid={imageInvalid || undefined}
              placeholder="https://example.com/social-card.png"
              value={value.image ?? ''}
              onValueChange={(image) => onImageChange(image || null)}
            />
            <FieldDescription>Optional. Use a publicly accessible image URL</FieldDescription>
            <LinkImageUploader
              image={value.image}
              onUploaded={onImageChange}
              onUploadingChange={onUploadingChange}
            />
            {imageInvalid && (
              <FieldDescription tone="error">
                Use an http:// or https:// image URL without credentials, up to 4096 characters after URL
                encoding
              </FieldDescription>
            )}
          </Field>
        </>
      )}
    </>
  )
}
