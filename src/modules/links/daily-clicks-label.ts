import { formatNumber } from '@/components/ui/format-number'
import { pluralize } from '@/components/ui/pluralize'

// Describes a 30-day daily click series, oldest first, for assistive technology.
export const dailyClicksLabel = (subject: string, daily: readonly number[]) =>
  `${subject}: ${pluralize(
    daily.reduce((sum, clicks) => sum + clicks, 0),
    'click',
  )} in 30 days, at most ${formatNumber(Math.max(0, ...daily))} a day, ${formatNumber(daily.at(-1) ?? 0)} today`
