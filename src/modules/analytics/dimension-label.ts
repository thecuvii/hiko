import type { AnalyticsDimension } from './analytics-dimensions'
import { directReferrer } from './referrer-host'
import { capitalize } from '@/components/ui/capitalize'

const regions = new Intl.DisplayNames(['en'], { type: 'region' })

// Readable names for recorded values; links are labelled from their records instead.
export function dimensionLabel(dimension: Exclude<AnalyticsDimension, 'linkId'>, value: string) {
  if (dimension.startsWith('utm')) {
    if (value.startsWith('v:')) return value.slice(2)
    if (value === 'none') return 'Not set'
    if (value === 'not-redirected') return 'No destination redirect'
    if (value === 'over-limit') return 'Value exceeds 200 bytes'
    return 'Not collected'
  }
  // This bucket includes missing, malformed and unsupported Referer values, not only direct navigation.
  if (dimension === 'referrer') return value === directReferrer ? 'Unknown source' : value
  if (dimension === 'device') return capitalize(value)
  if (dimension === 'country') {
    if (!/^[A-Z]{2}$/.test(value)) return 'Unknown'
    try {
      return regions.of(value) ?? value
    } catch {
      return value
    }
  }
  return value
}
