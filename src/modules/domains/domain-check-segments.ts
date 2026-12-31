import { format } from 'date-fns'
import { tz } from '@date-fns/tz'
import { pluralize } from '@/components/ui/pluralize'
import type { DomainCheckDay } from './domain-view'

// Check days as status strip segments: a day with any failed check failed; a day with only setup checks has
// nothing decisive to show.
export const domainCheckSegments = (days: readonly DomainCheckDay[]) =>
  days.map((day) => {
    const total = day.ok + day.failed + day.pending
    return {
      key: day.day,
      status: day.failed > 0 ? ('failed' as const) : day.ok > 0 ? ('ok' as const) : ('none' as const),
      label: format(`${day.day}T00:00:00Z`, 'MMM d', { in: tz('UTC') }),
      detail:
        total === 0
          ? undefined
          : day.failed > 0
            ? `${day.failed} of ${pluralize(total, 'check')} failed`
            : day.ok > 0
              ? pluralize(total, 'check')
              : `${pluralize(total, 'check')}, setup pending`,
    }
  })
