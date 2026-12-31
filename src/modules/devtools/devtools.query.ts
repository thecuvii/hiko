import { queryOptions } from '@tanstack/react-query'
import { requestDevtools } from './request-devtools'

export function devtoolsQueryOptions() {
  return queryOptions({
    queryKey: ['devtools'] as const,
    queryFn: ({ signal }) => requestDevtools(undefined, signal),
    staleTime: 30_000,
    retry: false,
    refetchOnWindowFocus: false,
  })
}
