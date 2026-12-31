import { useQuery } from '@tanstack/react-query'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { translateCommandQueryOptions } from './assistant.query'

// Reads one sentence as a palette command, with the page and how many links it would act on. Asking the same
// thing again reuses the answer; the palette keeps its deterministic commands either way.
export function useTranslateCommand(request: { text: string; page: string; selected: number }) {
  const query = useQuery(translateCommandQueryOptions(useOrganizationId(), request))
  return { command: query.data, pending: query.isPending, error: query.error }
}
