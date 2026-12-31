import { useMemo } from 'react'
import { useNow } from '@/components/ui/use-now'
import { useLinkChanges } from '@/modules/audit/use-link-changes'
import type { AnalyticsBucket, AnalyticsSelection } from './analytics.schema'
import { analyticsWindow } from './analytics-window'
import { bucketKey } from './bucket-key'
import { useViewerTimeZone } from './use-viewer-time-zone'

// Link changes inside a report's window, keyed by the chart bucket they fall in. Pass a link to mark only
// its own changes.
export function useChangeMarkers(
  selection: AnalyticsSelection,
  bucket: AnalyticsBucket | undefined,
  linkId?: string,
) {
  const timeZone = useViewerTimeZone()
  const window = analyticsWindow({ ...selection, tz: timeZone }, useNow(60_000))
  const { changes } = useLinkChanges(window && bucket ? { from: window.start, to: window.end } : null, linkId)
  // Kept while the changes are, so charts that depend on the markers do not redraw on every render.
  return useMemo(
    () =>
      bucket
        ? changes.map(({ at, label, time, actor, phrase, target }) => ({
            key: bucketKey(at, bucket, timeZone),
            label,
            time,
            actor,
            phrase,
            target,
          }))
        : [],
    [changes, bucket, timeZone],
  )
}
