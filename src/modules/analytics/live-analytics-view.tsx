import { useEffect, useRef, useState } from 'react'
import { PauseIcon } from '@/components/icons/pause-icon'
import { RecheckIcon } from '@/components/icons/recheck-icon'
import { ResumeIcon } from '@/components/icons/resume-icon'
import { PageHeader } from '@/components/layout/page-header'
import { PageHeaderActions } from '@/components/layout/page-header-actions'
import { PageHeaderHeading } from '@/components/layout/page-header-heading'
import { PageHeaderTitle } from '@/components/layout/page-header-title'
import { Button } from '@/components/ui/button'
import { notify } from '@/components/ui/notify'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { LiveAnalyticsFrame } from '@/modules/analytics/blocks/live-analytics-frame'
import { LiveAnalyticsLinkFilter } from '@/modules/analytics/blocks/live-analytics-link-filter'
import { useOrganizationId } from '@/modules/organizations/use-organization-id'
import { analytics } from './analytics'
import { AnalyticsDomainSelect } from './analytics-domain-select'
import { LiveAnalyticsContent } from './live-analytics-content'
import { LiveAnalyticsFreshness } from './live-analytics-freshness'
import { liveAnalyticsPeriods } from './live-analytics-period'
import type { LiveAnalyticsSelection } from './live-analytics-selection'
import { LiveAnalyticsStatus } from './live-analytics-status'
import { rememberLiveAnalyticsPeriod } from './remember-live-analytics-period'

const windows = liveAnalyticsPeriods.map(({ minutes, label }) => ({ value: String(minutes), label }))

export function LiveAnalyticsView({
  selection,
  onChange,
}: {
  selection: LiveAnalyticsSelection
  onChange: (selection: LiveAnalyticsSelection) => void
}) {
  const organizationId = useOrganizationId()
  const scope = JSON.stringify([organizationId, selection])
  const [pause, setPause] = useState({ scope, paused: false })
  // Scope changes can also come from browser history. Resume without remounting focused controls.
  if (pause.scope !== scope) setPause({ scope, paused: false })
  const paused = pause.scope === scope && pause.paused
  const [fullscreen, setFullscreen] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const query = analytics.useLive(selection, { paused })
  const { data } = query
  const selectedLinkLabel =
    data?.links.find((link) => link.value === selection.linkId)?.label ?? 'Selected link'
  const changeSelection = (next: LiveAnalyticsSelection) => {
    setPause({ scope, paused: false })
    rememberLiveAnalyticsPeriod(organizationId, next.minutes)
    onChange(next)
  }

  // Native full screen can also be left with Escape or the browser's own controls.
  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === frame.current)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === frame.current) await document.exitFullscreen()
      else if (frame.current?.requestFullscreen) await frame.current.requestFullscreen()
      else notify('Full screen is not available in this browser.', 'error')
    } catch {
      notify('Could not enter full screen. Try again from this browser window.', 'error')
    }
  }

  return (
    <LiveAnalyticsFrame ref={frame} bleed>
      <PageHeader>
        <PageHeaderHeading>
          <PageHeaderTitle>Hiko Live</PageHeaderTitle>
          <LiveAnalyticsStatus
            data={data}
            paused={paused}
            failed={query.isError}
            refreshing={query.isFetching}
            waiting={query.fetchStatus === 'paused'}
          />
        </PageHeaderHeading>
        <PageHeaderActions>
          <SegmentedControl
            aria-label="Historical time range"
            options={windows}
            value={String(selection.minutes)}
            onValueChange={(value) =>
              changeSelection({ ...selection, minutes: Number(value) as LiveAnalyticsSelection['minutes'] })
            }
          />
          <AnalyticsDomainSelect
            value={selection.domainId ?? ''}
            portalContainer={frame}
            onChange={(domainId) =>
              changeSelection({ ...selection, domainId: domainId || undefined, linkId: undefined })
            }
          />
          <Button
            variant="ghost"
            aria-label={paused ? 'Resume automatic updates' : 'Pause automatic updates'}
            aria-pressed={paused}
            onClick={() => setPause({ scope, paused: !paused })}
          >
            {paused ? <ResumeIcon /> : <PauseIcon />}
            {paused ? 'Resume' : 'Pause'}
          </Button>
          <Button
            variant="ghost"
            aria-label="Refresh dashboard"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <RecheckIcon />
            Refresh
          </Button>
          <Button variant="ghost" onClick={() => void toggleFullscreen()}>
            {fullscreen ? 'Exit full screen' : 'Full screen'}
          </Button>
        </PageHeaderActions>
      </PageHeader>
      <LiveAnalyticsContent
        layoutStorageKey={`hiko:live:layout:v1:${organizationId}`}
        paused={paused}
        portalContainer={frame}
        key={scope}
        data={data}
        failed={query.isError}
        waiting={query.fetchStatus === 'paused'}
        filter={
          selection.linkId && (
            <LiveAnalyticsLinkFilter
              label={selectedLinkLabel}
              onClear={() => changeSelection({ ...selection, linkId: undefined })}
            />
          )
        }
        status={<LiveAnalyticsFreshness data={data?.available ? data : undefined} paused={paused} />}
        onSelectLink={(linkId) => changeSelection({ ...selection, linkId })}
      />
    </LiveAnalyticsFrame>
  )
}
