import { pluralize } from '@/components/ui/pluralize'
import type { DomainView } from './domain-view'
import { formatPerDay } from './format-per-day'

// What pausing a domain stops, with its clicks per day over the last 7 days when they are known.
export const domainPauseImpact = (
  domain: Pick<DomainView, 'serving' | 'activeLinkCount'>,
  traffic: { perDay: number } | null | undefined,
) =>
  domain.serving
    ? `${pluralize(domain.activeLinkCount, 'link')} stop redirecting${traffic ? ` (${formatPerDay(traffic.perDay)})` : ''}`
    : 'No links redirect from it now'
