import * as stylex from '@stylexjs/stylex'
import { CountryFlag } from '@/components/ui/country-flag'
import { SiteIcon } from '@/components/ui/site-icon/site-icon'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import { AnalyticsDimensionIcon } from './analytics-dimension-icon'
import { AnalyticsReferrerLabel } from './analytics-referrer-label'
import { focusRing } from '@/styles/focus-ring'
import { font } from '@/styles/tokens.stylex'
import { formatLiveAnalyticsTime } from './format-live-analytics-time'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'

// A readable observation, without implying an exact event location or a navigable destination.
export function LiveAnalyticsFeedRecord({
  record,
  referenceAt,
  onPreviewCountry,
}: {
  record: LiveAnalyticsResult['recent'][number]
  referenceAt?: number
  onPreviewCountry?: (country: string | null) => void
}) {
  const deviceLabel = `Device: ${record.device}`
  const at = new Date(record.at)
  const timeLabel = at.toUTCString()
  return (
    <li
      tabIndex={0}
      onMouseEnter={() => onPreviewCountry?.(record.country)}
      onMouseLeave={() => onPreviewCountry?.(null)}
      onFocus={() => onPreviewCountry?.(record.country)}
      onBlur={() => onPreviewCountry?.(null)}
      {...stylex.props(liveAnalyticsWidgetStyles.row, styles.row, focusRing.inside)}
    >
      <SiteIcon src={record.faviconSrc ?? undefined} size={20} />
      <span
        title={record.link}
        aria-label={record.link}
        {...stylex.props(styles.link, liveAnalyticsWidgetStyles.primaryText)}
      >
        {record.link.replace(/^https?:\/\//i, '')}
      </span>
      <time
        dateTime={at.toISOString()}
        title={timeLabel}
        aria-label={timeLabel}
        {...stylex.props(styles.time, liveAnalyticsWidgetStyles.mutedText)}
      >
        {formatLiveAnalyticsTime(record.at, { referenceAt: referenceAt ?? record.at, seconds: 'same-day' })}
      </time>
      <div {...stylex.props(styles.context, liveAnalyticsWidgetStyles.mutedText)}>
        <span title={record.countryLabel} {...stylex.props(styles.flag)}>
          <CountryFlag code={record.country} xstyle={styles.countryFlag} />
          <VisuallyHidden>Country: {record.countryLabel}</VisuallyHidden>
        </span>
        <span title={deviceLabel} {...stylex.props(styles.device)}>
          <AnalyticsDimensionIcon dimension="device" value={record.device} xstyle={styles.contextIcon} />
          <span {...stylex.props(styles.deviceLabel)}>{record.device}</span>
        </span>
        <span {...stylex.props(styles.referrer)}>
          <AnalyticsReferrerLabel label={record.referrer} faviconSrc={record.referrerFaviconSrc} />
        </span>
      </div>
    </li>
  )
}

const styles = stylex.create({
  row: {
    display: 'grid',
    gridTemplateColumns: '20px minmax(0, 1fr) auto',
    alignItems: 'center',
    columnGap: 8,
    rowGap: 2,
    minHeight: 56,
    paddingBlock: 7,
    paddingInline: 8,
    boxSizing: 'border-box',
    borderTopWidth: 0,
  },
  flag: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 20,
    height: 20,
    flexShrink: 0,
  },
  countryFlag: { width: 20, height: 20, fontSize: 18 },
  link: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: 13,
    fontWeight: 500,
    lineHeight: '20px',
  },
  time: {
    fontFamily: font.mono,
    fontSize: 10,
    lineHeight: '14px',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    textAlign: 'right',
  },
  context: {
    gridColumn: '1 / -1',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
    paddingInlineStart: 28,
    fontSize: 12,
    lineHeight: '16px',
  },
  contextIcon: { width: 14, height: 14 },
  device: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    flex: '0 1 auto',
    minWidth: 0,
    maxWidth: '35%',
  },
  deviceLabel: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  referrer: {
    flex: '1 1 0%',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
})
