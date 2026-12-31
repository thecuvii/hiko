import { useUtmTemplates } from './use-utm-templates'

// Every template in list order, for pickers that need names rather than ids.
export function useUtmTemplateOptions() {
  const { items, isPending, error } = useUtmTemplates()
  return { items, isPending, error }
}
