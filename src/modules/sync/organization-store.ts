import { organizationStores } from './organization-stores'

// The workspace layout opens an organization's store before anything below it reads.
export function organizationStore(organizationId: string) {
  const store = organizationStores.get(organizationId)
  if (!store) throw new Error(`The store of organization ${organizationId} is not open.`)
  return store
}
