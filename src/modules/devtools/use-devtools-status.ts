import { useQuery } from '@tanstack/react-query'
import { devtoolsQueryOptions } from './devtools.query'

export function useDevtoolsStatus() {
  return useQuery(devtoolsQueryOptions())
}
