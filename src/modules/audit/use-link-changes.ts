import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { useSessionUser } from '@/modules/auth/use-session-user'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { actorLabel } from './actor-label'
import { auditPresentation } from './audit-presentation'
import { linkChangesQueryOptions } from './audit.query'

const none: Array<{
  id: string
  at: number
  label: string
  time: string
  actor: string
  phrase: string
  target?: string
}> = []

// Link changes inside a time window, oldest first, using the same action and target as the audit timeline: as
// one label, and as its parts for places that set them apart.
export function useLinkChanges(window: { from: number; to: number } | null, target?: string) {
  const user = useSessionUser()
  const query = useQuery({
    ...linkChangesQueryOptions(useOrganizationId(), window ?? { from: 0, to: 0 }, target),
    enabled: window !== null,
    select: (data) =>
      data.items.map((entry) => {
        const presentation = auditPresentation(entry, target)
        const actor =
          entry.actorType === 'user' && entry.actorId === user?.id
            ? 'You'
            : actorLabel({ type: entry.actorType, name: entry.actorName })
        const time = format(entry.createdAt, 'HH:mm')
        const subject = presentation.target?.label
        return {
          id: entry.id,
          at: entry.createdAt,
          label: [time, actor, presentation.phrase, subject].filter(Boolean).join(' · '),
          time,
          actor,
          phrase: presentation.phrase,
          target: subject,
        }
      }),
  })
  return { changes: query.data ?? none, isPending: query.isPending && window !== null }
}
