import type { ReactNode } from 'react'
import * as stylex from '@stylexjs/stylex'
import { ClickIcon } from '@/components/icons/click-icon'
import { LiveIcon } from '@/components/icons/live-icon'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/components/ui/format-number'
import { MorphFigure } from '@/components/ui/morph-figure'
import { liveAnalyticsPeriod } from '@/modules/analytics/live-analytics-period'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import { live, primary } from '@/styles/tokens.stylex'
import { LiveAnalyticsTrend } from './live-analytics-trend'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'

const roomy = '@media (min-width: 1100px) and (min-height: 760px)'

// Keep every digit visible while reserving room for the quantity's unit.
function totalSize(value: string, sampled: boolean) {
  const width = [...value].reduce((sum, char) => sum + (/\d/.test(char) ? 0.6 : 0.32), 0)
  return `min(48px, calc((100cqi - ${sampled ? 76 : 58}px) / ${Math.max(1.2, width).toFixed(2)}))`
}

export function LiveAnalyticsOverview({
  data,
  unavailable = false,
  filter,
}: {
  data?: LiveAnalyticsResult
  unavailable?: boolean
  filter?: ReactNode
}) {
  const off = unavailable || data?.available === false
  const total = off ? '—' : data ? formatNumber(data.totals.clicks) : null
  const recent = off ? '—' : data ? formatNumber(data.totals.clicksLast5Minutes) : null
  const sampled = !off && Boolean(data?.sampled)
  const period = data ? `Last ${liveAnalyticsPeriod(data.window.minutes).label}` : 'Selected period'
  return (
    <section aria-label="Cumulative and recent clicks" {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.history)}>
        <h3 {...stylex.props(styles.label, liveAnalyticsWidgetStyles.secondaryText)}>
          <ClickIcon xstyle={[styles.icon, styles.historyMark]} />
          {period}
        </h3>
        <div {...stylex.props(styles.quantity)}>
          {total === null ? (
            <Skeleton width="60%" height={48} />
          ) : (
            <MorphFigure
              xstyle={[
                liveAnalyticsWidgetStyles.primaryText,
                styles.value,
                styles.fit(totalSize(total, sampled)),
              ]}
            >
              {total}
            </MorphFigure>
          )}
          <span {...stylex.props(liveAnalyticsWidgetStyles.primaryText, styles.unit)}>
            {sampled && (
              <span {...stylex.props(liveAnalyticsWidgetStyles.secondaryText, styles.estimate)}>
                estimated
              </span>
            )}
            clicks
          </span>
        </div>
        <p {...stylex.props(styles.scope, liveAnalyticsWidgetStyles.mutedText)}>
          <MorphFigure>
            {data?.available
              ? `All countries · ${formatNumber(data.totals.activeCountries)} countries · ${formatNumber(data.totals.activeLinks)} links`
              : 'All countries'}
          </MorphFigure>
        </p>
      </div>
      <div {...stylex.props(styles.recent)}>
        <div {...stylex.props(styles.recentHeading)}>
          <h3 {...stylex.props(styles.label, liveAnalyticsWidgetStyles.secondaryText)}>
            <LiveIcon xstyle={[styles.icon, styles.recentMark]} />
            Last 5 minutes
          </h3>
          <div {...stylex.props(styles.recentQuantity)}>
            {recent === null ? (
              <Skeleton width={54} height={30} />
            ) : (
              <MorphFigure xstyle={styles.recentValue}>{recent}</MorphFigure>
            )}
            <span {...stylex.props(styles.recentUnit, liveAnalyticsWidgetStyles.secondaryText)}>clicks</span>
          </div>
        </div>
        <LiveAnalyticsTrend data={data} unavailable={unavailable} mode="recent" />
        <p {...stylex.props(styles.scope, liveAnalyticsWidgetStyles.mutedText)}>
          Included in the selected period{sampled ? ' · Estimated' : ''}
        </p>
      </div>
      {filter && <div {...stylex.props(styles.filter)}>{filter}</div>}
    </section>
  )
}

const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    minWidth: 0,
    minHeight: 0,
    flex: { default: '0 0 auto', [roomy]: '1 1 auto' },
    overflowY: { default: 'visible', [roomy]: 'auto' },
    overscrollBehaviorY: 'contain',
    scrollbarWidth: 'thin',
    padding: 16,
    paddingBottom: { default: 16, [roomy]: 28 },
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    containerType: 'inline-size',
  },
  history: { display: 'flex', flexDirection: 'column', flexShrink: 0, gap: 6, minWidth: 0 },
  label: {
    margin: 0,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.5,
  },
  icon: { width: 16, height: 16 },
  historyMark: {
    color: live.mapHistory,
  },
  recentMark: {
    color: primary.border,
  },
  quantity: { display: 'flex', alignItems: 'last baseline', gap: 8, minWidth: 0, minHeight: 48 },
  value: {
    minWidth: 0,
    fontWeight: 500,
    lineHeight: 1,
    letterSpacing: '-0.045em',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  },
  fit: (fontSize: string) => ({ fontSize }),
  unit: {
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    gap: 2,
    fontSize: 18,
    lineHeight: '22px',
    letterSpacing: '-0.02em',
  },
  estimate: { fontSize: 11, lineHeight: '14px', letterSpacing: 0 },
  scope: { margin: 0, fontSize: 11, lineHeight: '16px', overflowWrap: 'anywhere' },
  recent: {
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    gap: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: live.glassDividerStrong,
  },
  recentHeading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentQuantity: { display: 'flex', alignItems: 'baseline', gap: 5 },
  recentValue: {
    color: primary.border,
    fontSize: 30,
    fontWeight: 500,
    lineHeight: 1.1,
    letterSpacing: '-0.03em',
    fontVariantNumeric: 'tabular-nums',
  },
  recentUnit: { fontSize: 12 },
  filter: { minWidth: 0 },
})
