import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { draftLinkQueryOptions } from './assistant.query'

const none = { destination: '' }

// Asks the assistant for slug, title, tag and UTM suggestions for a page, once per page; null asks nothing.
// The form works without them.
export function useDraftLink(page: { destination: string; title?: string; description?: string } | null) {
  const query = useQuery({
    ...draftLinkQueryOptions(useOrganizationId(), page ?? none),
    enabled: page !== null,
  })
  return { suggestion: query.data, pending: query.isFetching, error: query.error }
}
