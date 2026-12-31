import { LinkImageUploadControl } from './link-image-upload-control'
import { links } from './links'

// Picks an image file; the uploaded image shows only while it is still the preview image.
export function LinkImageUploader(props: {
  image: string | null
  onUploaded: (image: string) => void
  onUploadingChange: (uploading: boolean) => void
}) {
  const upload = links.useUploadImage()
  return <LinkImageUploadControl {...props} upload={upload} />
}
