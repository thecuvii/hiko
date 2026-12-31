import type { ComponentProps, ReactNode } from 'react'
import type { PopoverContent } from '@/components/ui/popover-content'
import { LiveAnalyticsDashboard } from '@/modules/analytics/blocks/live-analytics-dashboard'
import type { LiveAnalyticsResult } from './live-analytics-result'

export function LiveAnalyticsContent({
  data,
  failed,
  waiting = false,
  filter,
  status,
  onSelectLink,
  paused,
  portalContainer,
  layoutStorageKey,
}: {
  data?: LiveAnalyticsResult
  layoutStorageKey: string
  failed: boolean
  waiting?: boolean
  paused?: boolean
  portalContainer?: ComponentProps<typeof PopoverContent>['container']
  filter?: ReactNode
  status?: ReactNode
  onSelectLink: (linkId: string) => void
}) {
  return (
    <LiveAnalyticsDashboard
      data={data?.available ? data : undefined}
      unavailable={data?.available === false || (failed && !data)}
      failed={failed}
      waiting={waiting}
      notice={
        failed
          ? data
            ? 'Could not refresh activity. The last snapshot is still shown. Use Refresh to try again.'
            : 'Could not load activity. Use Refresh to try again.'
          : data?.available === false
            ? 'Click analytics is unavailable for this environment. Use Refresh to try again'
            : 'No traffic values are shown until activity loads'
      }
      filter={filter}
      status={status}
      onSelectLink={onSelectLink}
      paused={paused}
      portalContainer={portalContainer}
      layoutStorageKey={layoutStorageKey}
    />
  )
}
