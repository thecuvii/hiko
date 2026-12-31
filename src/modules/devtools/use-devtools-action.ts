import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestDevtools } from './request-devtools'
import { devtoolsQueryOptions } from './devtools.query'
import type { DevtoolsAction } from './devtools.types'

export function useDevtoolsAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (action: DevtoolsAction) => {
      const result = await requestDevtools(action)
      // The server has signed in and activated the workspace; reload once to replace identity caches together.
      window.location.assign(`/org/${encodeURIComponent(result.organizationId)}`)
    },
    onError: () => queryClient.invalidateQueries({ queryKey: devtoolsQueryOptions().queryKey }),
    meta: { silent: true },
  })
}
