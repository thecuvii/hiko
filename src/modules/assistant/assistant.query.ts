import { queryOptions } from '@tanstack/react-query'
import { format } from 'date-fns'
import { api } from '@/modules/api/api'
import { unwrap } from '@/modules/api/unwrap'
import { viewerTimeZone } from '@/modules/analytics/viewer-time-zone'
import type { TranslatedCommand } from './translated-command'

// Assistant answers sit outside the ['org', id] keys on purpose: organization-wide refetches after a change
// must never ask the model again and spend the organization's budget. Each answer is kept for good and a
// failure is not retried.
const once = { staleTime: Infinity, retry: false, refetchOnWindowFocus: false } as const

export const draftLinkQueryOptions = (
  organizationId: string,
  page: { destination: string; title?: string; description?: string },
) =>
  queryOptions({
    ...once,
    queryKey: ['assistant', organizationId, 'draft-link', page] as const,
    queryFn: ({ signal }) =>
      unwrap(api.organizations({ organizationId }).assistant['draft-link'].post(page, { fetch: { signal } })),
  })

export const translateCommandQueryOptions = (
  organizationId: string,
  request: { text: string; page: string; selected: number },
) =>
  queryOptions({
    ...once,
    queryKey: ['assistant', organizationId, 'command', request] as const,
    queryFn: async (): Promise<TranslatedCommand> =>
      unwrap(
        api
          .organizations({ organizationId })
          // The viewer's own calendar day and time zone, so "tomorrow" means what they mean.
          .assistant.command.post({
            ...request,
            today: format(new Date(), 'yyyy-MM-dd'),
            tz: viewerTimeZone(),
          }),
      ),
  })
