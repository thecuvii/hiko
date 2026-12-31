import type { LinkImageType } from './link-image.schema'

const ascii = (bytes: Uint8Array, offset: number, length: number) =>
  String.fromCharCode(...bytes.subarray(offset, offset + length))
const dimensions = (width: number, height: number) => (width > 0 && height > 0 ? { width, height } : null)

// Pixel size from the image header without decoding; null when the header is malformed or incomplete.
export function linkImageDimensions(bytes: Uint8Array, type: LinkImageType) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (type === 'image/png')
    return bytes.byteLength >= 24 && ascii(bytes, 12, 4) === 'IHDR'
      ? dimensions(view.getUint32(16), view.getUint32(20))
      : null
  if (type === 'image/webp') {
    if (bytes.byteLength < 30) return null
    const chunk = ascii(bytes, 12, 4)
    if (chunk === 'VP8 ')
      return bytes[23] === 0x9d && bytes[24] === 0x01 && bytes[25] === 0x2a
        ? dimensions(view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff)
        : null
    if (chunk === 'VP8L') {
      if (bytes[20] !== 0x2f) return null
      const bits = view.getUint32(21, true)
      return dimensions((bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1)
    }
    if (chunk === 'VP8X')
      return dimensions(
        1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16)),
        1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16)),
      )
    return null
  }
  // JPEG: walk the marker segments up to the first start-of-frame.
  let offset = 2
  while (offset + 9 <= bytes.byteLength) {
    if (bytes[offset] !== 0xff) return null
    const marker = bytes[offset + 1]
    if (marker === 0xff) {
      offset += 1
      continue
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      offset += 2
      continue
    }
    // Scan data or the end of the image before any frame header means the file is not a valid JPEG.
    if (marker === 0xd9 || marker === 0xda) return null
    const length = view.getUint16(offset + 2)
    if (length < 2) return null
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
      return dimensions(view.getUint16(offset + 7), view.getUint16(offset + 5))
    offset += 2 + length
  }
  return null
}
