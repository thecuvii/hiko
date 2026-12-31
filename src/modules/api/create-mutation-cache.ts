import { MutationCache } from '@tanstack/react-query'
import { notify } from '@/components/ui/notify'
import { notifyError } from '@/components/ui/notify-error'
import { organizationStores } from '@/modules/sync/organization-stores'
import './mutation-meta'

// Refreshes what a change touched and reports its outcome, for every mutation in one place.
export function createMutationCache() {
  return new MutationCache({
    onSuccess: async (data, _variables, _result, mutation) => {
      // Awaited before the mutation resolves, so its caller already reads the organization's new state.
      const organizationId = mutation.meta?.organizationId
      if (organizationId) await organizationStores.get(organizationId)?.sync()
      const success = mutation.meta?.success
      if (success === true && typeof data === 'string') notify(data)
      else if (typeof success === 'string') notify(success)
    },
    onError: (error, _variables, _result, mutation) => {
      if (!mutation.meta?.silent) notifyError(error)
    },
    // Not awaited, so a mutation settles before the refetches it starts.
    onSettled: (_data, _error, _variables, _result, mutation, { client }) => {
      const { organizationId, invalidates } = mutation.meta ?? {}
      if (!organizationId) return
      // Sync already refreshed what it reports stale, such as the audit log; these are the rest.
      const modules = invalidates ?? [undefined]
      for (const module of modules)
        void client.invalidateQueries({
          queryKey: module ? ['org', organizationId, module] : ['org', organizationId],
        })
    },
  })
}
