import { useId, type ReactNode } from 'react'
import { Schema } from 'effect'
import { EditIcon } from '@/components/icons/edit-icon'
import { ImageIcon } from '@/components/icons/image-icon'
import { InfoIcon } from '@/components/icons/info-icon'
import { FieldDescription } from '@/components/ui/field-description'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { LinkPreview } from './link-preview.schema'
import { RouteInspectorField } from '@/modules/links/blocks/route-inspector-field'
import { RouteInspectorSection } from '@/modules/links/blocks/route-inspector-section'

const validImage = Schema.is(LinkPreview.fields.image)

// Pure authored fields also serve the local catalog, without metadata, organization or upload hooks.
export function LinkRoutePreviewFields({
  value,
  onChange,
  onImageChange,
  uploading = false,
  media,
}: {
  value: LinkPreview
  onChange: (value: LinkPreview) => void
  onImageChange: (image: string | null) => void
  uploading?: boolean
  media?: ReactNode
}) {
  const id = useId()
  const titleInvalid = !value.title.trim()
  const imageInvalid = Boolean(value.image?.trim() && !validImage(value.image.trim()))
  return (
    <>
      <RouteInspectorSection
        title="Custom preview"
        description="Public metadata for social apps. Your internal title and note are never used."
      >
        <RouteInspectorField
          label="Preview title"
          htmlFor={`${id}-title`}
          icon={<EditIcon />}
          invalid={titleInvalid}
        >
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
        </RouteInspectorField>
        <RouteInspectorField label="Preview description" htmlFor={`${id}-description`} icon={<InfoIcon />}>
          <Textarea
            id={`${id}-description`}
            name="preview-description"
            rows={3}
            maxLength={500}
            value={value.description}
            onValueChange={(description) => onChange({ ...value, description })}
          />
        </RouteInspectorField>
      </RouteInspectorSection>
      <RouteInspectorSection title="Media">
        <RouteInspectorField
          label="Preview image URL"
          htmlFor={`${id}-image`}
          icon={<ImageIcon />}
          invalid={imageInvalid}
          description="Optional. Use a publicly accessible image URL."
        >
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
          {media}
          {imageInvalid && (
            <FieldDescription tone="error">
              Use an http:// or https:// image URL without credentials, up to 4096 characters after URL
              encoding.
            </FieldDescription>
          )}
        </RouteInspectorField>
      </RouteInspectorSection>
    </>
  )
}
