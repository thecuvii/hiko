import * as stylex from '@stylexjs/stylex'
import hackerNewsIcon from '@/components/ui/site-icon/preview-icons/hacker-news.svg?url'
import xIcon from '@/components/ui/site-icon/preview-icons/x.png?url'
import type { LinkVisit } from '@/modules/links/link-visit'
import { space } from '@/styles/tokens.stylex'
import { LinkEvents } from './link-events'
import { LinkEventsSkeleton } from './link-events-skeleton'
import { LinkVisitRecords } from './link-visit-records'

const reference = Date.now() - 2 * 60_000
const visits: LinkVisit[] = [
  {
    at: reference,
    country: 'Japan',
    countryCode: 'JP',
    device: 'Mobile',
    os: 'iOS',
    referrer: 'x.com',
    referrerFaviconSrc: xIcon,
    route: 'iOS',
  },
  {
    at: reference - 3 * 60_000,
    country: 'United States',
    countryCode: 'US',
    device: 'Desktop',
    os: 'macOS',
    referrer: 'Unknown source',
    referrerFaviconSrc: null,
    route: 'Default',
  },
  {
    at: reference - 5 * 60_000,
    country: 'Japan',
    countryCode: 'JP',
    device: 'Mobile',
    os: 'iOS',
    referrer: 'x.com',
    referrerFaviconSrc: xIcon,
    route: 'Japan rule',
  },
  {
    at: reference - 9 * 60_000,
    country: 'Germany',
    countryCode: 'DE',
    device: 'Desktop',
    os: 'Windows',
    referrer: 'news.ycombinator.com',
    referrerFaviconSrc: hackerNewsIcon,
    route: 'Default',
  },
  {
    at: reference - 12 * 60_000,
    country: 'Unknown',
    countryCode: 'ZZ',
    device: 'Unknown',
    os: '',
    referrer: 'Unknown source',
    referrerFaviconSrc: null,
    route: 'Not recorded',
  },
  {
    at: reference - 24 * 60 * 60_000,
    country: 'United Kingdom',
    countryCode: 'GB',
    device: 'An unrecognized client device',
    os: 'An operating system with a very long name',
    referrer: 'a-very-long-newsletter-source.example.com',
    referrerFaviconSrc: 'data:image/png;base64,broken',
    route: 'United Kingdom mobile routing rule with a long label',
  },
]
const rows = visits.map((item) => ({ key: String(item.at), item }))

// Fictional visits show both a wide comparison table and two-line records in a narrow card.
export default function LinkEventsPreview() {
  return (
    <div {...stylex.props(styles.specimens)}>
      {[960, 300].map((width) => (
        <section
          key={width}
          aria-label={`${width}px fictional visits`}
          {...stylex.props(styles.sample(width))}
        >
          <p {...stylex.props(styles.label)}>{width}px · Fictional visits</p>
          <LinkEvents>
            <LinkVisitRecords rows={rows} />
          </LinkEvents>
        </section>
      ))}
      {[960, 300].map((width) => (
        <section key={width} aria-label={`${width}px loading visits`} {...stylex.props(styles.sample(width))}>
          <p {...stylex.props(styles.label)}>{width}px · Loading</p>
          <LinkEvents>
            <LinkEventsSkeleton />
          </LinkEvents>
        </section>
      ))}
    </div>
  )
}

const styles = stylex.create({
  specimens: { display: 'flex', flexDirection: 'column', gap: space.xl },
  sample: (width: number) => ({ width, maxWidth: '100%', minWidth: 0 }),
  label: { margin: '0 0 8px', fontSize: 12 },
})
