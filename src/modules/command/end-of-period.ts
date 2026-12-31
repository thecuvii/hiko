import { endOfDay, endOfMonth, endOfWeek, endOfYear } from 'date-fns'

// The last millisecond of the day, week (ending Sunday), month or year in the viewer's time zone that contains
// the time, matching how dates read in lists.
export const endOfPeriod = (time: number, period: 'day' | 'week' | 'month' | 'year') =>
  (period === 'year'
    ? endOfYear(time)
    : period === 'month'
      ? endOfMonth(time)
      : period === 'week'
        ? endOfWeek(time, { weekStartsOn: 1 })
        : endOfDay(time)
  ).getTime()
