import { pluralize } from '@/components/ui/pluralize'

// How busy a link or one of its rules is, from its clicks over 7 days, in the unit that reads best.
export const clickRate = (weekly: number) => {
  if (weekly === 0) return 'no clicks in the last 7 days'
  const hourly = weekly / (7 * 24)
  if (hourly >= 1) return `about ${pluralize(Math.round(hourly), 'click')}/hour`
  const daily = Math.round(weekly / 7)
  return daily >= 1 ? `about ${pluralize(daily, 'click')}/day` : `${pluralize(weekly, 'click')}/week`
}
