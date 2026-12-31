import type { RouteRuleOption } from './route-canvas-types'

const stages: Record<string, number> = {
  entry: 0,
  expiry: 1,
  password: 2,
  preview: 3,
  device: 4,
  ios: 4,
  android: 4,
  country: 5,
  geo: 5,
  destination: 6,
}

// Inspector add actions stay scoped to the selected rule's place in business order.
export function routeCanvasRuleOptions(available: RouteRuleOption[], source: string, target?: string) {
  if (source === 'country') return available.filter((option) => option.node === 'geo')
  if (source === 'device' && !target)
    return available.filter((option) => option.node === 'ios' || option.node === 'android')
  const after = stages[source]
  const before = stages[target ?? 'destination']
  if (after === undefined || before === undefined) return []
  return available.filter((option) => stages[option.node] > after && stages[option.node] < before)
}
