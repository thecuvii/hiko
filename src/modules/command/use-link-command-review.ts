import { pluralize } from '@/components/ui/pluralize'
import { useNow } from '@/components/ui/use-now'
import type { LinkEdit } from '@/modules/links/link-edit-request'
import { links } from '@/modules/links/links'
import type { LinkCommand } from './command-step'
import { linkCommandChanges } from './link-command-changes'

const none: string[] = []

// A link command's per-link preview and the one Apply that writes only the links that change. Archive offers
// Undo through its own toast; tags and expiry offer one Undo that restores every part.
export function useLinkCommandReview(command: LinkCommand, ids: string[]) {
  const records = links.useMany(ids)
  const archive = links.useArchive()
  const editing = links.useBulkEdit()
  const selection = links.useSelection(none)
  const rows = linkCommandChanges(records, command, useNow())
  const changed = rows.filter((row) => row.changed)
  // Rows are per field; counts are per link.
  const changedLinks = [...new Set(changed.map((row) => row.linkId))]
  const unchanged = records.length - changedLinks.length
  const apply = () => {
    if (command.action === 'archive') {
      archive.archive(changedLinks)
      // Archived links leave the list, so they no longer count as checked.
      selection.select([])
    } else if (command.action === 'edit') {
      const edits: LinkEdit[] = [
        ...(command.remove.length ? [{ action: 'untag' as const, tags: command.remove }] : []),
        ...(command.add.length ? [{ action: 'tag' as const, tags: command.add }] : []),
        ...(command.expiry ? [{ action: 'expire' as const, expiresAt: command.expiry.expiresAt }] : []),
      ]
      editing.editAll(records, edits)
    } else {
      editing.edit(
        records,
        command.action === 'expire' ? command : { action: command.action, tags: [command.tag] },
      )
    }
  }
  return {
    count: records.length,
    changed,
    apply,
    note: changed.length
      ? `${pluralize(changedLinks.length, 'link')} will change${unchanged ? `; ${pluralize(unchanged, 'link')} already ${unchanged === 1 ? 'matches' : 'match'}` : ''}. You can undo it.`
      : `${records.length === 1 ? 'This link already matches' : 'Every link already matches'}.`,
  }
}
