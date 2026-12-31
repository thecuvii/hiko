import { useDomains } from './use-domains'

// Connections grouped by hostname, each group where its first connection is in the list, so groups and
// their paths keep their places as the list refreshes.
export function useDomainGroups() {
  const { items, isPending, error } = useDomains()
  const groups: Array<{ hostname: string; ids: string[] }> = []
  for (const item of items) {
    const group = groups.find((entry) => entry.hostname === item.hostname)
    if (group) group.ids.push(item.id)
    else groups.push({ hostname: item.hostname, ids: [item.id] })
  }
  return { groups, isPending, error }
}
