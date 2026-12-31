import { useChangeLinks } from './use-change-links'
import { useLink } from './use-link'

// Archives a live link or restores an archived one.
export function useArchiveToggle(id: string) {
  const archived = (useLink(id)?.archivedAt ?? null) !== null
  const change = useChangeLinks()
  return {
    archived,
    pending: change.isPending,
    toggle: () => change.mutate({ ids: [id], action: archived ? 'restore' : 'archive' }),
  }
}
