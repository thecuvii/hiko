import { useState } from 'react'
import { ExpiryIcon } from '@/components/icons/expiry-icon'
import { useNow } from '@/components/ui/use-now'
import { useViewerTimeZone } from '@/modules/analytics/use-viewer-time-zone'
import { CommandChoices } from './command-choices'
import { endOfPeriod } from './end-of-period'
import { expiryLabel } from './expiry-label'
import { matchesQuery } from './matches-query'
import { parseExpiryDate } from './parse-expiry-date'
import { useCommandPalette } from './use-command-palette'

const periods = [
  { period: 'day', label: 'End of today' },
  { period: 'week', label: 'End of this week' },
  { period: 'month', label: 'End of this month' },
  { period: 'year', label: 'End of this year' },
] as const

// Picks when the links stop redirecting: the end of a UTC period, or the end of a typed future date.
export function CommandExpiryStep({
  context,
  initialQuery = '',
}: {
  context: string
  initialQuery?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const palette = useCommandPalette()
  const now = useNow()
  const icon = <ExpiryIcon />
  const choose = (expiresAt: number) => ({
    hint: expiryLabel(expiresAt),
    icon,
    stays: true,
    run: () =>
      palette.go({ kind: 'review', command: { action: 'expire', expiresAt }, back: { kind: 'expire' } }),
  })
  const typed = parseExpiryDate(query, useViewerTimeZone())
  const items = [
    ...(typed !== null && typed > now
      ? [{ id: 'expire:date', label: `On ${query.trim()}`, ...choose(typed) }]
      : []),
    ...periods
      .filter(({ label }) => matchesQuery(label, query))
      .map(({ period, label }) => ({ id: `expire:${period}`, label, ...choose(endOfPeriod(now, period)) })),
  ]
  return (
    <CommandChoices
      icon={icon}
      label="Expiry"
      placeholder="Pick one, or type a date as YYYY-MM-DD"
      context={context}
      groups={items.length ? [{ label: 'Expires', items }] : []}
      query={query}
      onQueryChange={setQuery}
      nested
    />
  )
}
