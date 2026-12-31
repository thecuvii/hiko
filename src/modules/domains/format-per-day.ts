import { formatNumber } from '@/components/ui/format-number'

// An average daily count of clicks, compact: "1.1K clicks/day", or "<1 click/day" for a trickle.
export const formatPerDay = (perDay: number) => {
  const rounded = Math.round(perDay)
  return perDay > 0 && perDay < 1
    ? '<1 click/day'
    : `${formatNumber(rounded, 'compact')} ${rounded === 1 ? 'click' : 'clicks'}/day`
}
