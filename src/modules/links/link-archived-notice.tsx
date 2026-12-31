import { Alert } from '@/components/ui/alert'
import { AlertAction } from '@/components/ui/alert-action'
import { AlertDescription } from '@/components/ui/alert-description'
import { Button } from '@/components/ui/button'
import { RelativeTime } from '@/components/ui/relative-time'
import { actorLabel } from '@/modules/audit/actor-label'
import { auditEntries } from '@/modules/audit/audit-entries'
import { session } from '@/modules/auth/session'
import { organizations } from '@/modules/organizations/organizations'
import { links } from './links'

// Why an archived link no longer redirects, who archived it, and the way back; deleting it forever is in the
// page's menu. The archiving actor comes from the link's newest history entry, which the log also loads.
export function LinkArchivedNotice({ id }: { id: string }) {
  const link = links.useOne(id)
  const canEdit = organizations.useCan('links:write')
  const restore = links.useArchiveToggle(id)
  const user = session.useUser()
  const [entry] = auditEntries.useAll({ category: 'link', target: id }).entries
  if (!link?.archivedAt) return null
  const actor =
    entry?.action === 'link.archived'
      ? entry.actorType === 'user' && entry.actorId === user?.id
        ? 'you'
        : actorLabel({ type: entry.actorType, name: entry.actorName })
      : null
  return (
    <Alert tone="neutral">
      <AlertDescription>
        Archived <RelativeTime value={link.archivedAt} />
        {actor && ` by ${actor}`} · visitors get the unavailable page
      </AlertDescription>
      {canEdit && (
        <AlertAction>
          <Button size="sm" disabled={restore.pending} onClick={restore.toggle}>
            Restore
          </Button>
        </AlertAction>
      )}
    </Alert>
  )
}
