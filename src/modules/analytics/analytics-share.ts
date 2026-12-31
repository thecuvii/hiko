import type { SharedAnalyticsScope, SharedAnalyticsWindow } from './shared-analytics'

export type AnalyticsShareSummary = {
  id: string
  scope: SharedAnalyticsScope
  window: SharedAnalyticsWindow
  createdAt: number
  expiresAt: number
  status: 'active' | 'expired' | 'revoked'
  url: string | null
}
