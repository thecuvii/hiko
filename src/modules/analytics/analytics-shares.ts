import { useAnalyticsShares } from './use-analytics-shares'
import { useAnalyticsSharePreview } from './use-analytics-share-preview'
import { useSharedAnalytics } from './use-shared-analytics'
import { useCreateAnalyticsShare } from './use-create-analytics-share'
import { useRevokeAnalyticsShare } from './use-revoke-analytics-share'

export const analyticsShares = {
  useAll: useAnalyticsShares,
  usePreview: useAnalyticsSharePreview,
  useReport: useSharedAnalytics,
  useCreate: useCreateAnalyticsShare,
  useRevoke: useRevokeAnalyticsShare,
}
