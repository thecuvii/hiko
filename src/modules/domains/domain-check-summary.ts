import { pluralize } from '@/components/ui/pluralize'
import type { DomainCheckDay } from './domain-view'

// A few days of checks in words: how many days, then whether every decisive check passed or how many failed.
export const domainCheckSummary = (days: readonly DomainCheckDay[]) => {
  const total = { ok: 0, failed: 0, pending: 0 }
  for (const day of days) {
    total.ok += day.ok
    total.failed += day.failed
    total.pending += day.pending
  }
  if (total.ok + total.failed + total.pending === 0) return 'No checks yet'
  const span = pluralize(days.length, 'day')
  return total.failed > 0
    ? `${span}, ${pluralize(total.failed, 'check')} failed`
    : total.ok > 0
      ? `${span}, all passed`
      : `${span}, setup pending`
}
