import { publicMetadataUrl } from './public-metadata-url'

export function linkMetadataUnavailableReason(value: string): string | null {
  const target = value.trim()
  if (publicMetadataUrl(target)) return null
  return target
    ? 'Use a public HTTP(S) destination URL on its default port, without credentials, to fetch its preview.'
    : 'Enter a destination URL to fetch its preview.'
}
