import { organizationStores } from './organization-stores'

// Disposes stores for other organizations after a route transition commits, so mounted views never read a dead store.
export function disposeOtherOrganizationStores(keepOrganizationId: string) {
  for (const [id, store] of organizationStores) {
    if (id === keepOrganizationId) continue
    store.dispose()
    organizationStores.delete(id)
  }
}
