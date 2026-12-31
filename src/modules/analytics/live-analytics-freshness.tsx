import { RelativeTime } from '@/components/ui/relative-time'
import type { LiveAnalyticsResult } from './live-analytics-result'

// Polling cadence, snapshot age and the latest observed click stay separate: the refresh interval says nothing
// about how quickly the provider delivers events.
export function LiveAnalyticsFreshness({ data, paused }: { data?: LiveAnalyticsResult; paused: boolean }) {
  return (
    <span role="status">
      {paused ? 'Updates paused' : 'Refreshes every 30 seconds'}
      {data && (
        <>
          {' · Snapshot '}
          <RelativeTime value={data.generatedAt} />
        </>
      )}
      {data?.latestEventAt !== null && data?.latestEventAt !== undefined && (
        <>
          {' · Latest observed click '}
          <RelativeTime value={data.latestEventAt} />
        </>
      )}
    </span>
  )
}
