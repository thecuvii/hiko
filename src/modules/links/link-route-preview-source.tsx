import { useId } from 'react'
import { FetchedIcon } from '@/components/icons/fetched-icon'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { Spinner } from '@/components/ui/spinner'
import { LinkSocialPreviewActions } from './blocks/link-social-preview-actions'
import { LinkDestinationPreview } from './link-destination-preview'
import type { LinkPreview } from './link-preview.schema'
import type { links } from './links'
import { RouteInspectorSection } from '@/modules/links/blocks/route-inspector-section'

// Filling from the source never replaces an authored title, description or uploaded image.
const fillEmptyFields = (value: LinkPreview, fetched: LinkPreview): LinkPreview => ({
  title: value.title.trim() ? value.title : fetched.title,
  description: value.description.trim() ? value.description : fetched.description,
  image: value.image?.trim() ? value.image : fetched.image,
})

function MetadataResult({ value, pending }: { value: LinkPreview | undefined; pending: boolean }) {
  if (!value || pending) return null
  return value.title || value.description || value.image ? (
    <LinkDestinationPreview value={value} />
  ) : (
    <FieldDescription>No preview metadata was found. You can enter custom values.</FieldDescription>
  )
}

export function LinkRoutePreviewSource({
  metadata,
  value,
  onChange,
  uploading,
}: {
  metadata: ReturnType<typeof links.useMetadata>
  value: LinkPreview | null
  onChange: (value: LinkPreview) => void
  uploading: boolean
}) {
  const unavailableId = useId()
  const fetched = metadata.data
  const hasMetadata = Boolean(fetched?.title || fetched?.description || fetched?.image)
  return (
    <RouteInspectorSection
      title="Source metadata"
      description="Social apps use the destination's metadata unless a custom preview is enabled. Fetched values are estimates until you save a custom preview."
    >
      <Field>
        <LinkSocialPreviewActions>
          <Button
            size="sm"
            aria-busy={metadata.isFetching || undefined}
            aria-describedby={!metadata.canFetch ? unavailableId : undefined}
            disabled={!metadata.canFetch || metadata.isFetching}
            onClick={() => metadata.fetch()}
          >
            {metadata.isFetching ? <Spinner /> : <FetchedIcon />}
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
          <FieldDescription id={unavailableId}>{metadata.unavailableReason}</FieldDescription>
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
        <MetadataResult value={fetched} pending={metadata.isFetching} />
      </Field>
    </RouteInspectorSection>
  )
}
