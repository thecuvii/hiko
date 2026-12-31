import { Sparkline } from '@/components/charts/sparkline'
import { dailyClicksLabel } from './daily-clicks-label'
import { links } from './links'

// A link's clicks per day over 30 days; empty while analytics are unavailable, where the count shows a dash.
export function LinkTrend({ id }: { id: string }) {
  const daily = links.useDailyClicks(id)
  const address = links.useAddress(id)
  if (!daily || !address) return null
  return (
    <Sparkline
      values={daily}
      label={dailyClicksLabel(`Daily clicks for ${address.label}`, daily)}
      tone={daily.some(Boolean) ? 'default' : 'muted'}
    />
  )
}
