import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/components/ui/error-message'
import { FieldDescription } from '@/components/ui/field-description'
import { Spinner } from '@/components/ui/spinner'
import { LinkSocialPreviewThumbnail } from './blocks/link-social-preview-thumbnail'
import { LinkSocialPreviewUpload } from './blocks/link-social-preview-upload'
import type { links } from './links'
import { linkImageTypes } from './link-image.schema'

// The controls render identically for every caller; upload state and commands enter at this boundary.
export function LinkImageUploadControl({
  image,
  onUploaded,
  onUploadingChange,
  upload,
}: {
  image: string | null
  onUploaded: (image: string) => void
  onUploadingChange: (uploading: boolean) => void
  upload: Pick<ReturnType<typeof links.useUploadImage>, 'isPending' | 'error' | 'data' | 'mutateAsync'>
}) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <LinkSocialPreviewUpload>
      <input
        ref={input}
        type="file"
        accept={linkImageTypes.join(',')}
        aria-label="Upload preview image"
        hidden
        disabled={upload.isPending}
        onChange={async (event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (!file) return
          onUploadingChange(true)
          try {
            onUploaded(await upload.mutateAsync(file))
          } catch {
            // The command keeps an actionable error beside the upload control.
          } finally {
            onUploadingChange(false)
          }
        }}
      />
      <Button
        aria-busy={upload.isPending || undefined}
        disabled={upload.isPending}
        onClick={() => input.current?.click()}
      >
        {upload.isPending && <Spinner />}
        Upload image
      </Button>
      <FieldDescription>PNG, JPEG or WebP, up to 5 MB. Uploaded images are public.</FieldDescription>
      {upload.isPending && <FieldDescription role="status">Uploading your preview image…</FieldDescription>}
      {upload.error && (
        <FieldDescription tone="error" role="alert">
          {errorMessage(upload.error)}
        </FieldDescription>
      )}
      {upload.data && upload.data === image && (
        <LinkSocialPreviewThumbnail src={upload.data} alt="Uploaded social preview" />
      )}
    </LinkSocialPreviewUpload>
  )
}
