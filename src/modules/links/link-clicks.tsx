import { formatNumber } from '@/components/ui/format-number'
import { pluralize } from '@/components/ui/pluralize'
import { LinkClicksCount } from './blocks/link-clicks-count'
import { LinksTableNoValue } from './blocks/links-table-no-value'
import { links } from './links'

// Clicks in the last 30 days; a dash when analytics are unavailable.
export function LinkClicks({ id }: { id: string }) {
  const clicks = links.useClicks(id)
  if (clicks === undefined) return <LinksTableNoValue label="Analytics is not set up" />
  return (
    <LinkClicksCount
      title={`${pluralize(clicks, 'click')} in the last 30 days`}
      count={formatNumber(clicks, 'compact')}
      unit={clicks === 1 ? 'click' : 'clicks'}
    />
  )
}
