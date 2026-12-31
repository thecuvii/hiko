// How a link's clicks split across its route branches over a window, as analytics.useRouteShares reports it.
export type RouteShares = {
  available: boolean
  total: number
  hours: number
  outcomes: ReadonlyArray<{ outcome: string; visits: number }>
}
