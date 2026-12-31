import * as stylex from '@stylexjs/stylex'
import linearIcon from '@/assets/site-icons/linear.svg?url'
import zolplayIcon from '@/assets/site-icons/zolplay.png?url'
import googleIcon from '@/components/ui/site-icon/preview-icons/google.png?url'
import hackerNewsIcon from '@/components/ui/site-icon/preview-icons/hacker-news.svg?url'
import xIcon from '@/components/ui/site-icon/preview-icons/x.png?url'
import type { LiveAnalyticsResult } from '@/modules/analytics/live-analytics-result'
import { themes } from '@/styles/tokens.stylex'
import { LiveAnalyticsFeedRecord } from './live-analytics-feed-record'
import { liveAnalyticsWidgetStyles } from './live-analytics-widget.stylex'

const referenceAt = Date.UTC(2026, 0, 2, 15, 24, 30)
const records: LiveAnalyticsResult['recent'] = [
  {
    id: 'fictional-desktop',
    at: referenceAt - 20_000,
    linkId: 'fictional-launch',
    link: 'https://go.example.com/launch',
    country: 'US',
    countryLabel: 'United States',
    device: 'Desktop',
    referrer: 'Unknown source',
    referrerFaviconSrc: null,
    faviconSrc: zolplayIcon,
  },
  {
    id: 'fictional-mobile',
    at: referenceAt - 86_400_000,
    linkId: 'fictional-guide',
    link: 'https://docs.example.com/launch',
    country: 'SG',
    countryLabel: 'Singapore',
    device: 'Mobile',
    referrer: 'news.ycombinator.com',
    referrerFaviconSrc: hackerNewsIcon,
    faviconSrc: linearIcon,
  },
  {
    id: 'fictional-older',
    at: Date.UTC(2025, 11, 31, 18, 42, 16),
    linkId: 'fictional-long-link',
    link: 'https://go.example.com/resources/a-very-long-guide?utm_source=newsletter',
    country: '',
    countryLabel: 'Unknown',
    device: 'An unrecognized client device',
    referrer: 'a-very-long-referrer.example.com',
    referrerFaviconSrc: 'data:image/png;base64,broken',
    faviconSrc: null,
  },
  {
    id: 'fictional-broken-icon',
    at: referenceAt - 3_600_000,
    linkId: 'fictional-broken-icon-link',
    link: 'https://go.example.com/unavailable-artwork',
    country: 'JP',
    countryLabel: 'Japan',
    device: 'Tablet',
    referrer: 'google.com',
    referrerFaviconSrc: googleIcon,
    faviconSrc: 'data:image/png;base64,broken',
  },
  {
    id: 'fictional-x-source',
    at: referenceAt - 7_200_000,
    linkId: 'fictional-x-source-link',
    link: 'https://go.example.com/updates',
    country: 'GB',
    countryLabel: 'United Kingdom',
    device: 'Desktop',
    referrer: 'x.com',
    referrerFaviconSrc: xIcon,
    faviconSrc: null,
  },
]

// Fictional observations use bundled site artwork plus missing and failed icons at both card widths.
export default function LiveAnalyticsFeedRecordPreview() {
  return (
    <div {...stylex.props(styles.root)}>
      {[440, 280].map((width) => (
        <section key={width} aria-label={`${width}px fictional feed`} {...stylex.props(styles.width(width))}>
          <p {...stylex.props(styles.label)}>{width}px · Fictional observations</p>
          <div {...stylex.props(themes.dark, liveAnalyticsWidgetStyles.surface, styles.card)}>
            <ol {...stylex.props(styles.list)}>
              {records.map((record) => (
                <LiveAnalyticsFeedRecord key={record.id} record={record} referenceAt={referenceAt} />
              ))}
            </ol>
          </div>
        </section>
      ))}
    </div>
  )
}

const styles = stylex.create({
  root: { display: 'flex', alignItems: 'start', flexWrap: 'wrap', gap: 24, minWidth: 0 },
  width: (width: number) => ({ width, maxWidth: '100%', minWidth: 0 }),
  label: { margin: '0 0 8px', fontSize: 12 },
  card: { padding: 16, boxSizing: 'border-box', borderRadius: 16, width: '100%', minWidth: 0 },
  list: { margin: 0, padding: 0, listStyle: 'none', minWidth: 0 },
})
