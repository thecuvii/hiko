import * as stylex from '@stylexjs/stylex'
import { RouteIcon } from '@/components/icons/route-icon'
import { CountryFlag } from '@/components/ui/country-flag'
import { RelativeTime } from '@/components/ui/relative-time'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { AnalyticsDimensionIcon } from '@/modules/analytics/blocks/analytics-dimension-icon'
import { AnalyticsReferrerLabel } from '@/modules/analytics/blocks/analytics-referrer-label'
import type { LinkVisit } from '@/modules/links/link-visit'
import { visitDevice } from '@/modules/links/visit-device'
import { content, font } from '@/styles/tokens.stylex'
import { linkVisitLayout } from './link-visit-layout.stylex'

// A link is already selected here, so a visit only needs its source, time and routing context.
export function LinkVisitRecord({ visit }: { visit: LinkVisit }) {
  const device = visitDevice(visit)
  const time = new Date(visit.at).toUTCString()
  return (
    <li {...stylex.props(linkVisitLayout.row)}>
      <div {...stylex.props(linkVisitLayout.primary)}>
        <span {...stylex.props(styles.source)}>
          <AnalyticsReferrerLabel label={visit.referrer} faviconSrc={visit.referrerFaviconSrc} />
        </span>
        <span {...stylex.props(styles.time)}>
          <RelativeTime value={visit.at} title={time} aria-label={time} />
        </span>
      </div>
      <div {...stylex.props(linkVisitLayout.context, styles.context)}>
        <span title={visit.country} {...stylex.props(styles.flag)}>
          <CountryFlag code={visit.countryCode} xstyle={styles.countryFlag} />
          <VisuallyHidden>Country: {visit.country}</VisuallyHidden>
        </span>
        <span title={device} {...stylex.props(styles.identity)}>
          <AnalyticsDimensionIcon
            dimension={visit.os ? 'os' : 'device'}
            value={visit.os || visit.device}
            xstyle={styles.icon}
          />
          <span {...stylex.props(styles.label)}>{device}</span>
        </span>
        <span title={`Served by: ${visit.route}`} {...stylex.props(styles.identity)}>
          <RouteIcon xstyle={styles.icon} />
          <span {...stylex.props(styles.label)}>
            <VisuallyHidden>Served by: </VisuallyHidden>
            {visit.route}
          </span>
        </span>
      </div>
    </li>
  )
}

const styles = stylex.create({
  source: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: 13,
    fontWeight: 500,
    lineHeight: '20px',
    color: content.primary,
  },
  time: {
    fontFamily: font.mono,
    fontSize: 10,
    lineHeight: '16px',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    color: content.tertiary,
  },
  context: {
    fontSize: 12,
    lineHeight: '16px',
    color: content.secondary,
  },
  flag: { display: 'flex', alignItems: 'center', width: 20, height: 20 },
  countryFlag: { width: 20, height: 20, fontSize: 18 },
  identity: { display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 },
  icon: { width: 14, height: 14, color: content.tertiary },
  label: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
})
