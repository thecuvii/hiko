import type { AnalyticsDimension } from './analytics-dimensions'
import type { RouteOutcome } from './route-outcome'

// An invented visit, shaped like a recorded click, for workspaces that show sample traffic.
export type SyntheticClick = Readonly<
  Record<AnalyticsDimension, string> & {
    at: number
    domainId: string
    visitor: string
    traffic: 'human' | 'bot' | 'preview' | 'gate'
    outcome: RouteOutcome
    lat: number
    lng: number
    city: string
    timeZone: string
  }
>
