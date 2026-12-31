import { Sparkline } from '@/components/charts/sparkline'
import { dailyClicksLabel } from '@/modules/links/daily-clicks-label'
import { LinkClicks } from '@/modules/links/link-clicks'
import { LinkSummary } from '@/modules/links/link-summary'
import { links } from '@/modules/links/links'
import { HomeLinkListItem } from '@/modules/home/blocks/home-link-list-item'
import { HomeLinkListTrend } from '@/modules/home/blocks/home-link-list-trend'
import { HomeLinkListValue } from '@/modules/home/blocks/home-link-list-value'

// A recent link as the links table shows it, with its daily clicks, live once it has any, and its total over
// the last 30 days, on the scale the list shares so a quiet link stays low beside a busy one. The list is
// newest first, so rows leave out when each link was created.
export function HomeRecentLink({ id, peak }: { id: string; peak?: number }) {
  const address = links.useAddress(id)
  const daily = links.useDailyClicks(id)
  if (!address) return null
  return (
    <HomeLinkListItem>
      <LinkSummary id={id} brief />
      <HomeLinkListTrend>
        {daily && (
          <Sparkline
            live={daily.some(Boolean)}
            baseline
            values={daily}
            max={peak}
            label={dailyClicksLabel(`Daily clicks for ${address.label}`, daily)}
            tone={daily.some(Boolean) ? 'default' : 'muted'}
          />
        )}
      </HomeLinkListTrend>
      <HomeLinkListValue>
        <LinkClicks id={id} />
      </HomeLinkListValue>
    </HomeLinkListItem>
  )
}
