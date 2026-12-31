import type { QueryClient } from '@tanstack/react-query'
import { auditKeys } from '@/modules/audit/audit.query'
import { analyticsSharesQueryOptions } from '@/modules/analytics/analytics-shares.query'
import { domainKeys } from '@/modules/domains/domains.query'
import { linkKeys } from '@/modules/links/links.query'
import { sessionQueryOptions } from '@/modules/organizations/session.query'
import { clearSyncSnapshots } from './clear-sync-snapshots'
import { createOrganizationStore } from './create-organization-store'
import { organizationStores } from './organization-stores'

// Entities read through organization-scoped queries, by what they are filed under.
const staleKeys = (organizationId: string, entity: 'audit' | 'analyticsShares') =>
  entity === 'audit' ? auditKeys.all(organizationId) : analyticsSharesQueryOptions(organizationId).queryKey

// Opens the organization's store. Other organizations' stores are disposed once the route commits, so mounted
// views never read a disposed store during an in-flight transition. Snapshots belong to the person who read them.
export function openOrganizationStore(queryClient: QueryClient, organizationId: string, userId: string) {
  const existing = organizationStores.get(organizationId)
  if (existing && !existing.closed) return existing
  // Route guards await `fetchQuery(sessionQueryOptions())` and slug suggestions await `fetchQuery(slugCheckQueryOptions(...))`;
  // wait for in-flight reads and pass `cancelRefetch: false` so invalidation never rejects callers with `CancelledError`.
  const refreshSettled = async (queryKey: readonly unknown[]) => {
    await Promise.allSettled(
      queryClient
        .getQueryCache()
        .findAll({ queryKey })
        .map((query) => query.promise),
    )
    await queryClient.invalidateQueries({ queryKey }, { cancelRefetch: false })
  }
  const refreshSession = () => refreshSettled(sessionQueryOptions().queryKey)
  const refreshQuery = async (queryKey: readonly unknown[]) => {
    await queryClient.cancelQueries({ queryKey })
    await queryClient.invalidateQueries({ queryKey })
  }
  const store = createOrganizationStore(organizationId, {
    snapshotKey: `${userId}/${organizationId}`,
    onStale: (entity) => {
      if (entity === 'links') {
        // Refresh derived counts, facets, attention, aliases and slug checks; leave ordered lists and movers
        // intact so background link checks never reorder rows under the viewer, and leave manual metadata
        // fetches running.
        const base = linkKeys.all(organizationId)
        for (const section of ['live', 'facets', 'attention', 'aliases'] as const)
          void refreshQuery([...base, section])
        void refreshSettled([...base, 'slug'])
        return
      }
      if (entity === 'domains') {
        void refreshQuery([...domainKeys.all(organizationId), 'traffic'])
        return
      }
      if (entity === 'audit' || entity === 'analyticsShares') {
        void refreshQuery(staleKeys(organizationId, entity))
        return
      }
      // The organization's name and the member's role live in the session.
      void refreshSession()
    },
    onReset: () => {
      const resetOrg = async () => {
        const queryKey = ['org', organizationId] as const
        const slugKey = [...linkKeys.all(organizationId), 'slug'] as const
        const notSlug = (query: { queryKey: readonly unknown[] }) =>
          !(query.queryKey[2] === 'links' && query.queryKey[3] === 'slug')
        await queryClient.cancelQueries({ queryKey, predicate: notSlug })
        await queryClient.invalidateQueries({ queryKey, predicate: notSlug })
        await refreshSettled(slugKey)
      }
      void Promise.all([resetOrg(), refreshSession()])
    },
    // A reload drops every record of the organization at once; the server sends the person where they belong.
    onRevoked: () => {
      store.dispose()
      void clearSyncSnapshots().finally(() => location.replace('/'))
    },
  })
  organizationStores.set(organizationId, store)
  return store
}
