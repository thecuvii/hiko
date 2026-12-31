import { linkImageDimensions } from './link-image-dimensions'
import { linkImageHeaderBytes, maxLinkImageBytes, maxLinkImageSide } from './link-image.schema'
import { linkImageType } from './link-image-type'

const unreadable = 'This image could not be read. Choose a valid PNG, JPEG or WebP image.'

// Reject unsupported or oversized images before either a real upload or local preview accepts them.
export async function validateLinkImage(file: File) {
  if (!file.size || file.size > maxLinkImageBytes) throw new Error('Choose an image up to 5 MB.')
  const header = new Uint8Array(await file.slice(0, linkImageHeaderBytes).arrayBuffer())
  const type = linkImageType(header)
  if (!type) throw new Error('Choose a PNG, JPEG or WebP image. SVG files are not supported.')
  const dimensions = linkImageDimensions(header, type)
  if (!dimensions) throw new Error(unreadable)
  if (dimensions.width > maxLinkImageSide || dimensions.height > maxLinkImageSide)
    throw new Error(`Choose an image up to ${maxLinkImageSide} pixels wide and tall.`)
  try {
    ;(await createImageBitmap(file)).close()
  } catch {
    throw new Error(unreadable)
  }
  return type
}
