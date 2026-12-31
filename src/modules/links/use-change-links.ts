import { useMutation } from '@tanstack/react-query'
import { notify } from '@/components/ui/notify'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { bulkSummary } from './bulk-summary'
import { changeLinks } from './change-links'
import type { LinkChange } from './change-links'
import type { LinkBulkEdit } from './link-bulk-edit'
import { linkWrites } from './link-writes'
import { linkKeys } from './links.query'

const verbs = {
  archive: 'Archived',
  restore: 'Restored',
  tag: 'Tagged',
  untag: 'Untagged',
  expire: 'Changed the expiry of',
  delete: 'Deleted',
  destination: 'Updated',
  edit: 'Changed',
}

// Undo uses only server-acknowledged changes and their saved versions. Every receipt can be submitted once.
export function useChangeLinks() {
  const organizationId = useOrganizationId()
  const undo = useMutation({
    mutationKey: linkKeys.activity(organizationId),
    mutationFn: (edits: LinkBulkEdit[]) =>
      changeLinks(organizationId, { ids: edits.map((edit) => edit.id), action: 'edit', edits }),
    retry: false,
    meta: { organizationId, invalidates: linkWrites, silent: true },
    onSuccess: (results) =>
      notify(bulkSummary('Reverted', results), results.some((result) => !result.ok) ? 'error' : 'neutral'),
    onError: () => notify('Undo could not be confirmed. Reload links before making another change.', 'error'),
  })
  return useMutation({
    mutationKey: linkKeys.activity(organizationId),
    mutationFn: (request: LinkChange) => changeLinks(organizationId, request),
    retry: false,
    meta: { organizationId, invalidates: linkWrites, silent: true },
    onSuccess: (results, request) => {
      const revert = results.flatMap((result) =>
        result.ok && result.changed && result.revert ? [result.revert] : [],
      )
      let used = false
      notify(
        bulkSummary(verbs[request.action], results),
        results.some((result) => !result.ok) ? 'error' : 'neutral',
        revert.length
          ? {
              label: 'Undo',
              onClick: () => {
                if (used) return
                used = true
                undo.mutate(revert)
              },
            }
          : undefined,
      )
    },
    onError: () =>
      notify('Change could not be confirmed. Reload links before making another change.', 'error'),
  })
}
