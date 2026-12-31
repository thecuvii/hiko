import type { QueryClient } from '@tanstack/react-query'
import type { RegisteredRouter } from '@tanstack/react-router'
import { commandPaletteStore } from '@/modules/command/command-palette-store'
import { linkComposerStore } from '@/modules/links/link-composer-store'
import { linkSelectionStore } from '@/modules/links/link-selection-store'
import { closeOrganizationStores } from '@/modules/sync/close-organization-stores'

// Identity changes must not leak cached entities, UI drafts or late responses into the next session.
// Queries are reset in place rather than removed, so mounted readers pick up the next identity.
export async function resetClientState(query: QueryClient, router: RegisteredRouter) {
  closeOrganizationStores()
  linkComposerStore.setState({ start: null })
  linkSelectionStore.setState({ ids: [], anchor: null })
  commandPaletteStore.setState({ open: false, step: { kind: 'root' }, opener: null })
  query.getMutationCache().clear()
  query
    .getQueryCache()
    .getAll()
    .forEach((item) => item.reset())
  await router.invalidate()
}
