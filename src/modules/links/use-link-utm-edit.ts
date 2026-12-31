import { useRef, useState } from 'react'
import { ApiError } from '@/modules/api/api-error'
import type { LinkRecord } from './link.schema'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { useUpdateLink } from './use-update-link'

const versionConflict = (error: unknown) => error instanceof ApiError && error.code === 'VERSION_CONFLICT'

// Edits a link's destination from its list row. An edit starts with its first change and keeps the version it
// started from, so a save never overwrites an edit made elsewhere; until then the destination follows the link.
export function useLinkUtmEdit(link: LinkRecord) {
  const update = useUpdateLink(link.id)
  // A conflict means a newer version exists; sync reads it in.
  const { sync: reload } = useOrganizationStore()
  const [draft, setDraft] = useState<{ base: LinkRecord; destination: string } | null>(null)
  // Locks immediately, before the mutation's pending state reaches the next render.
  const pending = useRef(false)
  const dirty = draft !== null && draft.destination !== draft.base.destination
  const conflict = versionConflict(update.error)
  return {
    destination: dirty ? draft.destination : link.destination,
    dirty,
    saving: update.isPending,
    conflict,
    // A conflict has its own message; other rejections show beside the values.
    error: conflict ? null : update.error,
    change: (destination: string) => {
      if (pending.current) return
      update.reset()
      setDraft({ base: dirty ? draft.base : link, destination })
    },
    discard: () => {
      update.reset()
      setDraft(null)
    },
    save: async () => {
      if (!dirty || conflict || pending.current) return false
      pending.current = true
      // Awaited rather than given mutate callbacks, which are dropped when a save that removes the last UTM
      // parameter unmounts the chip and this hook with it.
      const saved = await update
        .mutateAsync({
          input: { domainId: draft.base.domainId, destination: draft.destination },
          version: draft.base.version,
        })
        .then(
          () => true,
          (error: unknown) => {
            if (versionConflict(error)) void reload()
            return false
          },
        )
      pending.current = false
      if (saved) setDraft(null)
      return saved
    },
  }
}
