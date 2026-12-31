import { lazy, Suspense, useRef, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import * as stylex from '@stylexjs/stylex'
import { RestoreIcon } from '@/components/icons/restore-icon'
import { Button } from '@/components/ui/button'
import type { PopoverContent } from '@/components/ui/popover-content'
import { content, space, text } from '@/styles/tokens.stylex'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import { LiveAnalyticsActivity } from './live-analytics-activity'
import { LiveAnalyticsOverview } from './live-analytics-overview'
import { LiveAnalyticsRankings } from './live-analytics-rankings'
import { LiveAnalyticsTrend } from './live-analytics-trend'
import { LiveAnalyticsWidget } from './live-analytics-widget'
import type { LiveAnalyticsMapAppearance } from './live-analytics-map-appearance'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'

const LiveAnalyticsMap = lazy(() =>
  import('./live-analytics-map').then((module) => ({ default: module.LiveAnalyticsMap })),
)
const roomy = '@media (min-width: 1100px) and (min-height: 760px)'
const compact = '@media (min-width: 1100px) and (max-width: 1439px) and (min-height: 760px)'

export function LiveAnalyticsDashboard({
  data,
  unavailable = false,
  failed = false,
  waiting = false,
  notice,
  filter,
  status,
  onSelectLink,
  paused = false,
  isStaticSample = false,
  portalContainer,
  mapAppearance,
  initialCountry = null,
  layoutStorageKey = 'hiko:live:layout:v1:preview',
}: {
  data?: LiveAnalyticsResult
  unavailable?: boolean
  failed?: boolean
  waiting?: boolean
  notice?: ReactNode
  filter?: ReactNode
  status?: ReactNode
  onSelectLink?: (linkId: string) => void
  paused?: boolean
  isStaticSample?: boolean
  portalContainer?: ComponentProps<typeof PopoverContent>['container']
  mapAppearance?: LiveAnalyticsMapAppearance
  initialCountry?: string | null
  layoutStorageKey?: string
}) {
  const [activeCountry, setActiveCountry] = useState<string | null>(initialCountry)
  const [previewCountry, setPreviewCountry] = useState<string | null>(null)
  const [resetVersion, setResetVersion] = useState(0)
  const canvas = useRef<HTMLDivElement>(null)
  return (
    <div aria-busy={(!data && !unavailable) || undefined} {...stylex.props(styles.root)}>
      <div ref={canvas} {...stylex.props(styles.stage)}>
        <div {...stylex.props(styles.map)}>
          <Suspense fallback={<div {...stylex.props(styles.placeholder)} />}>
            <LiveAnalyticsMap
              points={data?.points ?? []}
              period={data?.window ?? null}
              activeCountry={activeCountry}
              previewCountry={previewCountry}
              onSelectCountry={setActiveCountry}
              appearance={mapAppearance}
            />
          </Suspense>
        </div>
        <LiveAnalyticsWidget
          id="overview"
          label="overview"
          canvasRef={canvas}
          storageKey={layoutStorageKey}
          resetVersion={resetVersion}
          minWidth={260}
          minHeight={260}
          xstyle={styles.overview}
        >
          <LiveAnalyticsOverview data={data} unavailable={unavailable} filter={filter} />
        </LiveAnalyticsWidget>
        <LiveAnalyticsWidget
          id="trend"
          label="historical trend"
          canvasRef={canvas}
          storageKey={layoutStorageKey}
          resetVersion={resetVersion}
          minWidth={260}
          minHeight={180}
          xstyle={styles.trend}
        >
          <div {...stylex.props(styles.card)}>
            <LiveAnalyticsTrend data={data} unavailable={unavailable} fill />
          </div>
        </LiveAnalyticsWidget>
        <LiveAnalyticsWidget
          id="activity"
          label="recent observations"
          canvasRef={canvas}
          storageKey={layoutStorageKey}
          resetVersion={resetVersion}
          minWidth={260}
          minHeight={280}
          xstyle={styles.activity}
        >
          <LiveAnalyticsActivity
            data={data}
            unavailable={unavailable}
            failed={failed}
            waiting={waiting}
            paused={paused}
            activeCountry={activeCountry}
            onPreviewCountry={setPreviewCountry}
            isStaticSample={isStaticSample}
            fill
          />
        </LiveAnalyticsWidget>
      </div>
      <div {...stylex.props(styles.context)}>
        {(unavailable || failed) && (
          <span role="status" {...stylex.props(styles.notice)}>
            {notice ?? 'Traffic values are unavailable. Use Refresh to try again.'}
          </span>
        )}
        <div {...stylex.props(styles.status)}>
          {status}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setResetVersion((version) => version + 1)}
            xstyle={[liveAnalyticsWidgetStyles.control, styles.reset]}
          >
            <RestoreIcon />
            Reset layout
          </Button>
        </div>
        <div {...stylex.props(styles.footerTools)}>
          <span>
            {unavailable
              ? 'Traffic values unavailable'
              : data?.sampled
                ? 'Sampled totals · Observed countries and links'
                : 'Human redirects · Approximate locations'}
          </span>
          <LiveAnalyticsRankings
            data={data}
            unavailable={unavailable}
            activeCountry={activeCountry}
            onSelectCountry={setActiveCountry}
            onPreviewCountry={setPreviewCountry}
            onSelectLink={onSelectLink}
            portalContainer={portalContainer ?? canvas}
          />
        </div>
      </div>
    </div>
  )
}

const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.lg,
    position: 'relative',
    flex: { default: '0 0 auto', [roomy]: '1 1 0' },
    minWidth: 0,
    minHeight: 0,
    width: '100%',
  },
  stage: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.lg,
    position: 'relative',
    flex: { default: '0 0 auto', [roomy]: '1 1 0' },
    minWidth: 0,
    minHeight: 0,
    width: '100%',
    containerType: { default: 'inline-size', [roomy]: 'size' },
  },
  map: {
    position: { default: 'relative', [roomy]: 'absolute' },
    top: { default: 'auto', [roomy]: '50%', [compact]: 0 },
    left: { default: 'auto', [roomy]: 'calc(50% - 48px)', [compact]: '50%' },
    transform: { default: 'none', [roomy]: 'translate(-50%, -50%)', [compact]: 'translateX(-50%)' },
    width: {
      default: 'min(100%, 840px)',
      [roomy]: 'min(calc(100% - 350px), calc((100cqh - 112px) * 12 / 7))',
      [compact]: 'min(calc(100% - 420px), calc((100cqh - 202px) * 12 / 7))',
    },
    minWidth: 0,
    alignSelf: 'center',
  },
  placeholder: { width: '100%', aspectRatio: '12 / 7' },
  card: {
    boxSizing: 'border-box',
    minWidth: 0,
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
    flex: '1 1 auto',
    padding: 16,
  },
  overview: {
    position: { default: 'relative', [roomy]: 'absolute' },
    top: { default: 'auto', [roomy]: 0 },
    left: { default: 'auto', [roomy]: 0 },
    width: { default: '100%', [roomy]: 320, [compact]: 300 },
    height: { default: 'auto', [roomy]: 'min(330px, 100cqh)' },
  },
  trend: {
    position: { default: 'relative', [roomy]: 'absolute' },
    bottom: { default: 'auto', [roomy]: 0 },
    left: { default: 'auto', [roomy]: 0 },
    width: { default: '100%', [roomy]: 390 },
    height: { default: 'auto', [roomy]: 216 },
  },
  activity: {
    position: { default: 'relative', [roomy]: 'absolute' },
    top: { default: 'auto', [roomy]: 'clamp(0px, calc((100cqh - 560px) / 2), 160px)' },
    right: { default: 'auto', [roomy]: 0 },
    width: { default: '100%', [roomy]: 330, [compact]: 280 },
    height: { default: 'auto', [roomy]: 'min(484px, calc(100cqh - 52px))' },
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  context: {
    position: 'relative',
    flexShrink: 0,
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    fontSize: text.xs,
    lineHeight: 1.5,
    color: content.tertiary,
  },
  footerTools: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: space.sm,
  },
  status: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  reset: { display: { default: 'none', [roomy]: 'inline-flex' } },
  notice: { flexBasis: '100%' },
})
