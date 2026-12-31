import { useNow } from '@/components/ui/use-now'
import { LiveAnalyticsSignal } from '@/modules/analytics/blocks/live-analytics-signal'
import type { LiveAnalyticsResult } from './live-analytics-result'

const statuses = {
  unavailable: 'Unavailable',
  failed: 'Update failed',
  paused: 'Paused',
  waiting: 'Waiting for connection',
  refreshing: 'Refreshing',
  stale: 'Stale snapshot',
  automatic: 'Auto refresh',
} as const

export function LiveAnalyticsStatus({
  data,
  paused,
  failed,
  refreshing,
  waiting,
}: {
  data?: LiveAnalyticsResult
  paused: boolean
  failed: boolean
  refreshing: boolean
  waiting: boolean
}) {
  const now = useNow()
  const stale = data !== undefined && now - data.generatedAt > 90_000
  const status =
    data?.available === false
      ? statuses.unavailable
      : failed
        ? statuses.failed
        : paused
          ? statuses.paused
          : waiting
            ? statuses.waiting
            : refreshing
              ? statuses.refreshing
              : stale
                ? statuses.stale
                : statuses.automatic
  const tone =
    waiting || failed || data?.available === false || (stale && !paused)
      ? 'warning'
      : paused
        ? 'idle'
        : 'live'
  return (
    <>
      <LiveAnalyticsSignal tone={tone}>{status}</LiveAnalyticsSignal>
      {data?.sampled && <LiveAnalyticsSignal tone="warning">Sampled data</LiveAnalyticsSignal>}
    </>
  )
}
