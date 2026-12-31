import { linkImagePath } from './link-image.schema'

// Delivery ignores query strings and fragments; both schemes address the same management-host object.
export const managedLinkImageKey = (image: string | null | undefined, appUrl: string) => {
  if (!image) return null
  const url = new URL(image)
  if (!['http:', 'https:'].includes(url.protocol) || url.host !== new URL(appUrl).host) return null
  if (!url.pathname.startsWith(linkImagePath)) return null
  const key = url.pathname.slice(linkImagePath.length)
  return /^previews\/[a-f0-9-]{36}\.(png|jpeg|webp)$/.test(key) ? key : null
}
