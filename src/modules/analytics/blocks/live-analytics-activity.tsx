import * as stylex from '@stylexjs/stylex'
import { useRef, useState } from 'react'
import { LiveIcon } from '@/components/icons/live-icon'
import { PauseIcon } from '@/components/icons/pause-icon'
import { ResumeIcon } from '@/components/icons/resume-icon'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { pluralize } from '@/components/ui/pluralize'
import { useNow } from '@/components/ui/use-now'
import { focusRing } from '@/styles/focus-ring'
import { font, live, space, themes } from '@/styles/tokens.stylex'
import { dimensionLabel } from '@/modules/analytics/dimension-label'
import { AnalyticsDimensionIcon } from './analytics-dimension-icon'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import { liveAnalyticsPeriod } from '@/modules/analytics/live-analytics-period'
import { formatLiveAnalyticsTime } from './format-live-analytics-time'
import { LiveAnalyticsFeedRecord } from './live-analytics-feed-record'
import { LiveAnalyticsSignal } from './live-analytics-signal'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'

type ObservedRecord = LiveAnalyticsResult['recent'][number]
type UpdateState = 'failed' | 'waiting' | 'stale' | null
const roomy = '@media (min-width: 1100px) and (min-height: 760px)'
const compactHeading = '@container (max-width: 400px)'

// Freeze the observed snapshot while it is being read. These records are a sampled glimpse,
// not an exhaustive event log; their IDs are rendering keys rather than replay cursors.
export function LiveAnalyticsActivity({
  data,
  unavailable = false,
  failed = false,
  waiting = false,
  paused = false,
  activeCountry = null,
  onPreviewCountry,
  isStaticSample = false,
  fill = false,
}: {
  data?: LiveAnalyticsResult
  unavailable?: boolean
  failed?: boolean
  waiting?: boolean
  paused?: boolean
  activeCountry?: string | null
  onPreviewCountry?: (country: string | null) => void
  isStaticSample?: boolean
  fill?: boolean
}) {
  const [frozenSnapshot, setFrozenSnapshot] = useState<LiveAnalyticsResult | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const scrollFreezeArmed = useRef(true)
  const frozen = frozenSnapshot !== null
  const now = useNow()
  const updateState: UpdateState = failed
    ? 'failed'
    : waiting
      ? 'waiting'
      : data !== undefined && now - data.generatedAt > 90_000
        ? 'stale'
        : null
  const feed = getFeedState(
    data,
    frozenSnapshot,
    unavailable,
    paused,
    activeCountry,
    isStaticSample,
    updateState,
  )

  function freeze() {
    scrollFreezeArmed.current = true
    if (!frozen && feed.snapshot?.available && !feed.showUnavailable) {
      setFrozenSnapshot(feed.snapshot)
    }
  }

  function resume() {
    // Ignore native scroll continuation until the reader starts another interaction.
    scrollFreezeArmed.current = false
    setFrozenSnapshot(null)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  function armScrollFreeze() {
    scrollFreezeArmed.current = true
  }

  return (
    <section
      aria-label="Recent observations"
      {...stylex.props(themes.dark, liveAnalyticsWidgetStyles.primaryText, styles.root, fill && styles.fill)}
    >
      <div {...stylex.props(styles.heading)}>
        <h3 {...stylex.props(styles.headingText)}>
          <LiveIcon xstyle={styles.headingIcon} />
          Recent observations
        </h3>
        <LiveAnalyticsSignal tone={feed.signal.tone} xstyle={styles.headingSignal}>
          {feed.signal.label}
        </LiveAnalyticsSignal>
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={frozen}
          disabled={feed.freezeDisabled}
          onClick={frozen ? resume : freeze}
          xstyle={[liveAnalyticsWidgetStyles.control, styles.followButton]}
        >
          {frozen ? <ResumeIcon xstyle={styles.headingIcon} /> : <PauseIcon xstyle={styles.headingIcon} />}
          {frozen ? 'Resume follow' : 'Freeze'}
        </Button>
      </div>
      <div {...stylex.props(styles.scope, liveAnalyticsWidgetStyles.secondaryText)}>
        <span
          title={activeCountry ? dimensionLabel('country', activeCountry) : 'All countries'}
          {...stylex.props(styles.country)}
        >
          <AnalyticsDimensionIcon
            dimension="country"
            value={activeCountry ?? undefined}
            xstyle={styles.controlIcon}
          />
          <span {...stylex.props(styles.countryLabel)}>
            {activeCountry ? dimensionLabel('country', activeCountry) : 'All countries'}
          </span>
        </span>
        {!feed.loading && !feed.showUnavailable && (
          <span {...stylex.props(styles.recordCount, liveAnalyticsWidgetStyles.mutedText)}>
            {pluralize(feed.events.length, 'record')}
          </span>
        )}
      </div>
      <div
        ref={scrollRef}
        role="region"
        aria-label="Observed click records"
        aria-busy={feed.loading}
        tabIndex={0}
        onWheel={armScrollFreeze}
        onTouchStart={armScrollFreeze}
        onPointerDown={armScrollFreeze}
        onKeyDown={armScrollFreeze}
        onFocusCapture={freeze}
        onScroll={(event) => {
          if (event.currentTarget.scrollTop <= 0) return
          if (!scrollFreezeArmed.current) {
            event.currentTarget.scrollTop = 0
            return
          }
          freeze()
        }}
        onMouseLeave={() => onPreviewCountry?.(null)}
        {...stylex.props(styles.scroll, fill && styles.fillScroll, focusRing.inside)}
      >
        <FeedRecords
          snapshot={feed.snapshot}
          events={feed.events}
          loading={feed.loading}
          unavailable={feed.showUnavailable}
          activeCountry={activeCountry}
          onPreviewCountry={onPreviewCountry}
        />
      </div>
      <div {...stylex.props(styles.footer)}>
        <p
          title={`${feed.note}${frozenSnapshot ? ` · Frozen ${formatLiveAnalyticsTime(frozenSnapshot.generatedAt, { date: true, seconds: true })}` : ''} · UTC`}
          {...stylex.props(styles.note, liveAnalyticsWidgetStyles.mutedText)}
        >
          {feed.note}
          {frozenSnapshot && (
            <>
              {' '}
              ·{' '}
              <time
                dateTime={new Date(frozenSnapshot.generatedAt).toISOString()}
                {...stylex.props(styles.snapshotTime)}
              >
                Frozen {formatLiveAnalyticsTime(frozenSnapshot.generatedAt, { date: true, seconds: true })}
              </time>
            </>
          )}
          {' · UTC'}
        </p>
      </div>
    </section>
  )
}

function getFeedState(
  data: LiveAnalyticsResult | undefined,
  frozenSnapshot: LiveAnalyticsResult | null,
  unavailable: boolean,
  paused: boolean,
  activeCountry: string | null,
  isStaticSample: boolean,
  updateState: UpdateState,
) {
  const frozen = frozenSnapshot !== null
  const snapshot = frozenSnapshot ?? data
  const updatesUnavailable = unavailable || data?.available === false
  const showUnavailable = !frozen && updatesUnavailable
  const loading = !snapshot && !showUnavailable
  const events = (snapshot?.recent ?? []).filter(
    (event) => activeCountry === null || event.country === activeCountry,
  )
  return {
    snapshot,
    events,
    showUnavailable,
    loading,
    freezeDisabled: !frozen && (!snapshot?.available || showUnavailable),
    signal: getFeedSignal(loading, updatesUnavailable, frozen, isStaticSample, paused, updateState),
    note:
      getFeedNote(
        frozen,
        updatesUnavailable,
        isStaticSample,
        snapshot?.sampled ?? false,
        loading,
        paused,
        updateState,
      ) + (snapshot ? ` · Last ${liveAnalyticsPeriod(snapshot.window.minutes).label}` : ''),
  }
}

function getFeedSignal(
  loading: boolean,
  unavailable: boolean,
  frozen: boolean,
  isStaticSample: boolean,
  paused: boolean,
  updateState: UpdateState,
): { tone: 'idle' | 'live' | 'warning'; label: string } {
  if (unavailable) return { tone: 'warning', label: 'Unavailable' }
  if (loading)
    return updateState === 'waiting'
      ? { tone: 'warning', label: 'Waiting for connection' }
      : { tone: 'idle', label: 'Loading' }
  if (frozen) return { tone: 'idle', label: 'Frozen' }
  if (isStaticSample) return { tone: 'idle', label: 'Snapshot' }
  if (updateState === 'failed') return { tone: 'warning', label: 'Update failed' }
  if (paused) return { tone: 'idle', label: 'Paused' }
  if (updateState === 'waiting') return { tone: 'warning', label: 'Waiting for connection' }
  if (updateState === 'stale') return { tone: 'warning', label: 'Stale snapshot' }
  return { tone: 'live', label: 'Auto refresh' }
}

function getFeedNote(
  frozen: boolean,
  unavailable: boolean,
  isStaticSample: boolean,
  sampled: boolean,
  loading: boolean,
  paused: boolean,
  updateState: UpdateState,
) {
  if (isStaticSample) {
    const origin =
      loading || unavailable ? 'Fictional preview' : sampled ? 'Fictional sample' : 'Fictional snapshot'
    return `${origin} · No auto updates`
  }
  if (loading)
    return updateState === 'waiting'
      ? 'Waiting for connection · No snapshot loaded'
      : 'Loading observed records'
  if (unavailable)
    return frozen ? 'Updates unavailable · Snapshot retained' : 'Updates unavailable · Next refresh retries'
  const origin = sampled ? 'Sampled records' : 'Observed records'
  if (updateState === 'failed')
    return `${origin} · Update failed · Snapshot retained${paused ? ' · Automatic updates paused' : ''}`
  if (updateState === 'waiting')
    return `${origin} · Waiting for connection · Snapshot retained${paused ? ' · Automatic updates paused' : ''}`
  if (updateState === 'stale' && !paused) return `${origin} · Snapshot out of date`
  if (frozen) return origin
  return `${origin} · ${paused ? 'Automatic updates paused' : '30s snapshots'}`
}

function FeedRecords({
  snapshot,
  events,
  loading,
  unavailable,
  activeCountry,
  onPreviewCountry,
}: {
  snapshot?: LiveAnalyticsResult
  events: ObservedRecord[]
  loading: boolean
  unavailable: boolean
  activeCountry: string | null
  onPreviewCountry?: (country: string | null) => void
}) {
  if (unavailable) {
    return (
      <FeedMessage
        title="Observations unavailable"
        detail="Observed records could not be loaded. The next refresh will try again."
      />
    )
  }
  if (loading) {
    return (
      <div aria-hidden="true" {...stylex.props(styles.loading)}>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} {...stylex.props(styles.loadingRow)}>
            <Skeleton shape="block" width={20} height={20} />
            <Skeleton width={index % 2 === 0 ? '76%' : '62%'} />
            <Skeleton width={52} />
            <div {...stylex.props(styles.loadingContext)}>
              <Skeleton shape="block" width={20} height={20} />
              <Skeleton width="22%" />
              <span {...stylex.props(styles.loadingSource)}>
                <Skeleton shape="block" width={16} height={16} />
                <Skeleton width="70%" />
              </span>
            </div>
          </div>
        ))}
      </div>
    )
  }
  if (events.length === 0) {
    const message = getEmptyMessage(activeCountry, snapshot?.totals.clicks === 0)
    return <FeedMessage title={message.title} detail={message.detail} />
  }
  return (
    <ol {...stylex.props(styles.list)}>
      {events.map((event) => (
        <LiveAnalyticsFeedRecord
          key={event.id}
          record={event}
          referenceAt={snapshot?.generatedAt}
          onPreviewCountry={onPreviewCountry}
        />
      ))}
    </ol>
  )
}

function FeedMessage({ title, detail }: { title: string; detail: string }) {
  return (
    <div {...stylex.props(styles.message)}>
      <p {...stylex.props(styles.messageTitle, liveAnalyticsWidgetStyles.primaryText)}>{title}</p>
      <p {...stylex.props(styles.messageDetail, liveAnalyticsWidgetStyles.secondaryText)}>{detail}</p>
    </div>
  )
}

function getEmptyMessage(activeCountry: string | null, noClicks: boolean) {
  if (activeCountry) {
    return {
      title: 'No matching observed records',
      detail:
        'This country has no matching records among the latest 20 global observations. Country totals may still show traffic.',
    }
  }
  return {
    title: noClicks ? 'No clicks in this period' : 'No observed records in this snapshot',
    detail:
      'Shows up to 20 latest observed records from the selected period. These can be older than 5 minutes.',
  }
}

const styles = stylex.create({
  root: {
    containerType: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    minWidth: 0,
    minHeight: 0,
    maxHeight: 460,
    boxSizing: 'border-box',
    padding: 16,
    gap: space.sm,
  },
  fill: {
    height: { default: 'auto', [roomy]: '100%' },
    maxHeight: { default: 460, [roomy]: 'none' },
    flex: { default: '0 0 auto', [roomy]: '1 1 auto' },
  },
  heading: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'auto minmax(0, 1fr) auto',
      [compactHeading]: 'minmax(0, 1fr) auto',
    },
    alignItems: 'center',
    alignContent: 'center',
    columnGap: 8,
    rowGap: 4,
    minHeight: 44,
    flexShrink: 0,
  },
  headingText: {
    gridColumn: '1',
    gridRow: '1',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    margin: 0,
    fontSize: 13,
    fontWeight: 600,
    lineHeight: '20px',
  },
  headingIcon: { width: 18, height: 18 },
  headingSignal: {
    fontSize: 12,
    lineHeight: '20px',
    gridColumn: { default: '2', [compactHeading]: '1 / -1' },
    gridRow: { default: '1', [compactHeading]: '2' },
    justifySelf: 'start',
  },
  controlIcon: { width: 14, height: 14 },
  followButton: {
    fontSize: 12,
    lineHeight: '20px',
    gridColumn: { default: '3', [compactHeading]: '2' },
    gridRow: '1',
  },
  scope: {
    display: 'flex',
    flexWrap: 'nowrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: space.sm,
    rowGap: 2,
    minWidth: 0,
    fontSize: 12,
    lineHeight: '16px',
    flexShrink: 0,
  },
  country: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    flex: '1 1 0%',
    minWidth: 0,
  },
  countryLabel: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  recordCount: { flexShrink: 0, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  snapshotTime: { fontFamily: font.mono, fontSize: 11, whiteSpace: 'nowrap' },
  scroll: {
    // Keep absolutely positioned assistive labels inside this scroll viewport.
    position: 'relative',
    height: 322,
    minHeight: 0,
    flexShrink: 1,
    overflowY: 'auto',
    overscrollBehaviorY: 'contain',
    scrollbarWidth: 'thin',
    scrollbarGutter: 'stable',
  },
  fillScroll: {
    height: { default: 322, [roomy]: 'auto' },
    flex: { default: '0 1 auto', [roomy]: '1 1 0' },
  },
  list: { margin: 0, padding: 0, listStyle: 'none' },
  message: { display: 'flex', flexDirection: 'column', gap: space.sm, padding: space.lg },
  messageTitle: { margin: 0, fontSize: 14, fontWeight: 500, lineHeight: 1.5 },
  messageDetail: { margin: 0, fontSize: 12, lineHeight: 1.6 },
  loading: { display: 'flex', flexDirection: 'column' },
  loadingRow: {
    display: 'grid',
    gridTemplateColumns: '20px minmax(0, 1fr) auto',
    alignItems: 'center',
    columnGap: 8,
    rowGap: 2,
    minHeight: 56,
    boxSizing: 'border-box',
    paddingBlock: 7,
    paddingInline: 8,
  },
  loadingContext: {
    gridColumn: '2 / -1',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
    height: 20,
  },
  loadingSource: { display: 'flex', alignItems: 'center', gap: 4, flex: '1', minWidth: 0 },
  footer: {
    boxSizing: 'border-box',
    flexShrink: 0,
    paddingRight: { default: 0, [roomy]: 12 },
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: live.glassDivider,
  },
  note: {
    margin: 0,
    fontSize: 11,
    lineHeight: '16px',
    overflowWrap: 'anywhere',
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 3,
    overflow: 'hidden',
  },
})
