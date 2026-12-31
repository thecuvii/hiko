import { eq, useLiveQuery } from '@tanstack/react-db'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'

// The organization's only owner, who can neither leave nor give up the role; undefined while the roster
// loads or when several people own it.
export function useOnlyOwner() {
  const store = useOrganizationStore()
  const { data: owners } = useLiveQuery({
    query: (q) => q.from({ member: store.members }).where(({ member }) => eq(member.role, 'owner')),
  })
  return owners.length === 1 ? owners[0] : undefined
}
