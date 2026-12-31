import { dimensionLabel } from './dimension-label'

// How a route branch reads: "iOS", "Japan rule", "Default". Visits recorded before routes were tracked have none.
export const routeOutcomeLabel = (value: string) => {
  if (value.startsWith('geo:')) return `${dimensionLabel('country', value.slice(4))} rule`
  const labels: Record<string, string> = {
    ios: 'iOS',
    android: 'Android',
    default: 'Default',
    preview: 'Social preview',
    password: 'Password page',
    expired: 'Expired page',
  }
  return labels[value] ?? 'Not recorded'
}
