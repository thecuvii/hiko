import type { LinkRecord } from './link.schema'
import type { LinkEdit } from './link-edit-request'
import { linkEditRequest } from './link-edit-request'
import { useChangeLinks } from './use-change-links'

// Tags, untags or expires links, writing only the links that change; the summary toast offers Undo, which
// puts each link back as it was. editAll applies several edits to the same links as one change with one Undo.
export function useEditLinks() {
  const change = useChangeLinks()
  return {
    edit: (records: readonly LinkRecord[], edit: LinkEdit) => {
      const request = linkEditRequest(records, [edit])
      if (request.ids.length) change.mutate(request)
    },
    editAll: (records: readonly LinkRecord[], edits: LinkEdit[]) => {
      const request = linkEditRequest(records, edits)
      if (request.ids.length) change.mutate(request)
    },
    pending: change.isPending,
  }
}
