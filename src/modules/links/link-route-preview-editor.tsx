import { useContext, useId } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Field } from '@/components/ui/field'
import { FieldDescription } from '@/components/ui/field-description'
import { FieldLabel } from '@/components/ui/field-label'
import { LinkSocialPreviewToggle } from './blocks/link-social-preview-toggle'
import { LinkRouteImageUploader } from './link-route-image-uploader'
import type { LinkPreview } from './link-preview.schema'
import { LinkRoutePreviewFields } from './link-route-preview-fields'
import { LinkRoutePreviewSource } from './link-route-preview-source'
import { links } from './links'
import { RouteInspectorSection } from '@/modules/links/blocks/route-inspector-section'
import type { LinkRouteEditorServices } from './link-route-editor-services'
import { linkRouteEditorServicesContext } from './link-route-editor-services-context'

type Props = {
  destination: string
  value: LinkPreview | null
  onChange: (value: LinkPreview | null) => void
  protectedLink: boolean
  uploading: boolean
  onUploadingChange: (uploading: boolean) => void
  onImageChange: (image: string | null) => void
}

// The route inspector uses the same explicit metadata and upload operations as the regular editor.
export function LinkRoutePreviewEditor(props: Props) {
  const services = useContext(linkRouteEditorServicesContext)
  return services ? (
    <PreviewProperties {...props} metadata={services.metadata(props.destination)} />
  ) : (
    <ConnectedPreviewEditor {...props} />
  )
}

function ConnectedPreviewEditor(props: Props) {
  const metadata = links.useMetadata(props.destination)
  return <PreviewProperties {...props} metadata={metadata} />
}

function PreviewProperties({
  value,
  onChange,
  protectedLink,
  uploading,
  onUploadingChange,
  onImageChange,
  metadata,
}: Props & { metadata: ReturnType<LinkRouteEditorServices['metadata']> }) {
  const id = useId()
  const fetched = metadata.data
  return (
    <>
      <LinkRoutePreviewSource metadata={metadata} value={value} onChange={onChange} uploading={uploading} />
      <RouteInspectorSection title="Preview behavior">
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
            Custom values are shown to social apps instead of the destination's preview.
          </FieldDescription>
          {protectedLink && (
            <FieldDescription>
              Preview settings are saved, but password-protected links do not expose them to social apps.
            </FieldDescription>
          )}
        </Field>
      </RouteInspectorSection>
      {value && (
        <LinkRoutePreviewFields
          value={value}
          onChange={onChange}
          onImageChange={onImageChange}
          uploading={uploading}
          media={
            <LinkRouteImageUploader
              image={value.image}
              onUploaded={onImageChange}
              onUploadingChange={onUploadingChange}
            />
          }
        />
      )}
    </>
  )
}
