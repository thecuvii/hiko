import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { attentionQueryOptions } from './attention.query'

const none: string[] = []

// Links that need a look, by kind, each with how many there are in all: those whose destination failed its
// last check, and those that stop redirecting within 7 days, soonest first. The links themselves come from sync.
export function useAttention() {
  const query = useQuery(attentionQueryOptions(useOrganizationId()))
  return {
    broken: query.data?.broken.ids ?? none,
    brokenTotal: query.data?.broken.total ?? 0,
    expiring: query.data?.expiring.ids ?? none,
    expiringTotal: query.data?.expiring.total ?? 0,
    isPending: query.isPending,
    error: query.error,
  }
}
