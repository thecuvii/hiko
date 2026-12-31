import { linkSelectionStore } from './link-selection-store'
import { useChangeLinks } from './use-change-links'

// Archives links at once and offers Undo instead of asking first; archived links stop redirecting and leave
// the selection.
export function useArchiveLinks() {
  const change = useChangeLinks()
  return {
    archive: (ids: string[]) =>
      change.mutate(
        { ids, action: 'archive' },
        {
          onSuccess: (results) => {
            const archived = new Set(results.filter((result) => result.ok).map((result) => result.id))
            linkSelectionStore.setState((current) => ({ ids: current.ids.filter((id) => !archived.has(id)) }))
          },
        },
      ),
    pending: change.isPending,
  }
}
