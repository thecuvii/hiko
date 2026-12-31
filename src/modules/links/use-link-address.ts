import { shortLabel } from './short-label'
import { shortUrl } from './short-url'
import { useLink } from './use-link'

// The short link as a full URL and as displayed; null until the link is known.
export function useLinkAddress(id: string) {
  const link = useLink(id)
  return link ? { url: shortUrl(link), label: shortLabel(link) } : null
}
