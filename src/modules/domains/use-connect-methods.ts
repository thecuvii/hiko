import { useSessionUser } from '@/modules/auth/use-session-user'
import { useSyncStatus } from '@/modules/sync/use-sync-status'
import { domainMethods } from './domain-methods'

const order = ['cname', 'zone', 'route'] as const

// Methods this instance supports and this person may use, most common first.
export function useConnectMethods() {
  const available = useSyncStatus().domainProviders
  // Organization administrators connect their own DNS; account domains and paths need an instance administrator.
  const instanceAdmin = useSessionUser()?.instanceAdmin ?? false
  return order.filter(
    (method) => available.includes(domainMethods[method].provider) && (instanceAdmin || method === 'cname'),
  )
}
