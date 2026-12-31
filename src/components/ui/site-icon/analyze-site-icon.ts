type Palette = {
  color: string | null
  tone: 'dark' | 'light' | null
  rendering: 'mask' | 'image' | 'monochrome-image'
  maskSrc?: string
  bounds: { left: number; top: number; width: number; height: number; aspect: number } | null
}

const palettes = new Map<string, Palette>()
const neutral: Palette = { color: null, tone: null, rendering: 'image', bounds: null }
const limit = 128
const size = 24

type Bucket = { weight: number; red: number; green: number; blue: number }

// Sample the already loaded image without requesting it again. The full source URL is the cache key,
// avoiding collisions between different resources. Only transparent single-ink artwork gets an alpha mask.
export function analyzeSiteIcon(image: HTMLImageElement): Palette {
  const source = image.currentSrc || image.src
  const cached = palettes.get(source)
  if (cached) return cached
  let palette = neutral
  try {
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (context && image.naturalWidth && image.naturalHeight) {
      context.drawImage(image, 0, 0, size, size)
      const sampled = samplePalette(context.getImageData(0, 0, size, size).data)
      const maskSrc = sampled.rendering === 'mask' ? alphaMask(image) : null
      palette =
        sampled.rendering === 'mask' && !maskSrc
          ? neutral
          : { ...sampled, bounds: visibleBounds(image), ...(maskSrc ? { maskSrc } : {}) }
    }
  } catch {
    // Some image formats or cross-origin sources cannot be sampled; displaying the icon still works.
  }
  if (palettes.size >= limit) {
    const oldest = palettes.keys().next().value
    if (oldest !== undefined) palettes.delete(oldest)
  }
  palettes.set(source, palette)
  return palette
}

// Reuse the loaded pixels: CSS masks must not make another credentialed request for the source.
// A 128px alpha image stays crisp at the largest supported tile size on Retina displays.
function alphaMask(image: HTMLImageElement): string | null {
  const scale = 128 / Math.max(image.naturalWidth, image.naturalHeight)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext('2d')
  if (!context) return null
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

function samplePalette(pixels: Uint8ClampedArray): Palette {
  const buckets = new Map<number, Bucket>()
  let visible = 0
  let luminance = 0
  let transparent = 0
  let hasInk = false
  let achromatic = true
  const inkMinimum = [255, 255, 255]
  const inkMaximum = [0, 0, 0]
  for (let index = 0; index < pixels.length; index += 4) {
    const red = pixels[index]
    const green = pixels[index + 1]
    const blue = pixels[index + 2]
    const alpha = pixels[index + 3] / 255
    if (alpha < 0.05) transparent++
    visible += alpha
    luminance += alpha * (0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue))
    if (alpha >= 0.5) {
      hasInk = true
      if (Math.max(red, green, blue) - Math.min(red, green, blue) > 16) achromatic = false
      for (const [channel, value] of [red, green, blue].entries()) {
        inkMinimum[channel] = Math.min(inkMinimum[channel], value)
        inkMaximum[channel] = Math.max(inkMaximum[channel], value)
      }
    }
    const maximum = Math.max(red, green, blue)
    const minimum = Math.min(red, green, blue)
    const saturation = maximum ? (maximum - minimum) / maximum : 0
    if (alpha < 0.5 || minimum > 225 || maximum < 40 || saturation < 0.15) continue
    const weight = alpha * saturation
    const key = (red >> 5) * 64 + (green >> 5) * 8 + (blue >> 5)
    const bucket = buckets.get(key) ?? { weight: 0, red: 0, green: 0, blue: 0 }
    bucket.weight += weight
    bucket.red += red * weight
    bucket.green += green * weight
    bucket.blue += blue * weight
    buckets.set(key, bucket)
  }
  let dominant: Bucket | undefined
  for (const bucket of buckets.values()) {
    if (!dominant || bucket.weight > dominant.weight) dominant = bucket
  }
  // Only transparent, substantially single-ink images can become ink masks. Opaque artwork
  // and multicolor logos retain their original pixels; alpha antialiasing does not count as extra ink.
  const singleInk = hasInk && inkMaximum.every((maximum, channel) => maximum - inkMinimum[channel] <= 16)
  const hasTransparency = transparent > (pixels.length / 4) * 0.1
  const rendering = hasTransparency && singleInk ? 'mask' : 'image'
  if (!dominant) {
    return visible
      ? {
          color: null,
          tone: luminance / visible < 0.22 ? 'dark' : 'light',
          rendering: hasTransparency && hasInk && !singleInk && achromatic ? 'monochrome-image' : rendering,
          bounds: null,
        }
      : neutral
  }
  return {
    color: `rgb(${Math.round(dominant.red / dominant.weight)} ${Math.round(dominant.green / dominant.weight)} ${Math.round(dominant.blue / dominant.weight)})`,
    tone: null,
    rendering,
    bounds: null,
  }
}

function visibleBounds(image: HTMLImageElement): Palette['bounds'] {
  const scale = Math.min(1, 64 / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
  let left = canvas.width
  let top = canvas.height
  let right = -1
  let bottom = -1
  let transparent = 0
  for (let index = 3; index < pixels.length; index += 4) {
    if (pixels[index] < 13) {
      transparent++
      continue
    }
    const pixel = (index - 3) / 4
    const x = pixel % canvas.width
    const y = Math.floor(pixel / canvas.width)
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x)
    bottom = Math.max(bottom, y)
  }
  if (right < left || transparent <= canvas.width * canvas.height * 0.1) return null
  return {
    left: left / canvas.width,
    top: top / canvas.height,
    width: (right - left + 1) / canvas.width,
    height: (bottom - top + 1) / canvas.height,
    aspect: image.naturalWidth / image.naturalHeight,
  }
}

function linear(channel: number): number {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}
