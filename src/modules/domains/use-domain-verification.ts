import { useQuery, useQueryClient } from '@tanstack/react-query'
import { linkKeys } from '@/modules/links/links.query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { useOrganizationStore } from '@/modules/sync/use-organization-store'
import { changeDomain } from './change-domain'
import { useDomain } from './use-domain'

// While setup is incomplete, re-check on a backoff. Someone watching the checklist gets a check every
// 10 seconds until the domain is ready, including while a check reports a problem; cron keeps checking every
// 5 minutes after that. The interval pauses in background tabs.
export function useDomainVerification(id: string, watching = false) {
  const organizationId = useOrganizationId()
  const store = useOrganizationStore()
  const client = useQueryClient()
  const state = useDomain(id)?.state
  return useQuery({
    queryKey: ['domain-verification', organizationId, id],
    enabled: state === 'setup' || (watching && state === 'attention'),
    queryFn: async () => {
      const serving = store.domains.get(id)?.serving
      await changeDomain(organizationId, id, 'check', { background: true })
      // The check's findings reach the domain through sync.
      await store.sync()
      // Links only change when the domain starts or stops serving them.
      if (store.domains.get(id)?.serving !== serving)
        void client.invalidateQueries({ queryKey: linkKeys.all(organizationId) })
      return Date.now()
    },
    refetchInterval: (query) =>
      watching ? 10_000 : ([10_000, 20_000, 30_000][query.state.dataUpdateCount] ?? 60_000),
    retry: false,
  })
}
