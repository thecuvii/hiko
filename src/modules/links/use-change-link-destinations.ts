import { useRef } from 'react'
import { useMutation } from '@tanstack/react-query'
import { notify } from '@/components/ui/notify'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { bulkSummary } from './bulk-summary'
import { changeLinks } from './change-links'
import type { LinkDestinationChange } from './link-destination-change'
import { linkWrites } from './link-writes'
import { linkKeys } from './links.query'

type Edit = LinkDestinationChange & { before: string }

// The existing bulk endpoint and Undo toast, with receipts only for acknowledged, versioned writes.
export function useChangeLinkDestinations() {
  const organizationId = useOrganizationId()
  const undoUsed = useRef(false)
  const send = (destinations: LinkDestinationChange[]) =>
    changeLinks(organizationId, {
      ids: destinations.map((edit) => edit.id),
      action: 'destination',
      destinations,
    })
  const undo = useMutation({
    mutationKey: linkKeys.activity(organizationId),
    mutationFn: send,
    retry: false,
    meta: { organizationId, invalidates: linkWrites, silent: true },
    onSuccess: (results) =>
      notify(bulkSummary('Reverted', results), results.some((result) => !result.ok) ? 'error' : 'neutral'),
    onError: () => notify('Undo could not be confirmed. Reload links before making another change.', 'error'),
  })
  const runUndo = (edits: LinkDestinationChange[]) => {
    if (undoUsed.current || !edits.length) return
    undoUsed.current = true
    undo.mutate(edits)
  }
  const save = useMutation({
    mutationKey: linkKeys.activity(organizationId),
    mutationFn: async (edits: Edit[]) => {
      const results = await send(edits.map(({ before: _before, ...edit }) => edit))
      const revert = results.flatMap((result) => {
        const edit = edits.find((item) => item.id === result.id)
        return result.ok && result.changed && result.version && edit
          ? [{ id: result.id, version: result.version, destination: edit.before }]
          : []
      })
      return { results, revert, summary: bulkSummary('Updated', results) }
    },
    retry: false,
    meta: { organizationId, invalidates: linkWrites, silent: true },
    onSuccess: ({ summary, revert, results }) =>
      notify(
        summary,
        results.some((result) => !result.ok) ? 'error' : 'neutral',
        revert.length ? { label: 'Undo', onClick: () => runUndo(revert) } : undefined,
      ),
  })
  return { save, undo, revert: () => runUndo(save.data?.revert ?? []) }
}
