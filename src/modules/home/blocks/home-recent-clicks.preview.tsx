import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Card } from '@/components/ui/card'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { Text } from '@/components/ui/text'
import { useNow } from '@/components/ui/use-now'
import googleIcon from '@/components/ui/site-icon/preview-icons/google.png?url'
import hackerNewsIcon from '@/components/ui/site-icon/preview-icons/hacker-news.svg?url'
import xIcon from '@/components/ui/site-icon/preview-icons/x.png?url'
import { HomeClickRhythm } from './home-click-rhythm'
import { HomeClickTime } from './home-click-time'
import { HomeRecentClick } from './home-recent-click'
import { HomeRecentClicks } from './home-recent-clicks'
import { HomeRecentClicksSkeleton } from './home-recent-clicks-skeleton'

const clicks = [
  {
    link: 'go.example.com/launch',
    country: 'Japan',
    countryCode: 'JP',
    device: 'Mobile',
    os: 'iOS',
    route: 'Japan rule',
    referrer: 'x.com',
    referrerFaviconSrc: xIcon,
    city: 'Tokyo',
    timeZone: 'Asia/Tokyo',
    ago: 2,
  },
  {
    link: 'go.example.com/docs',
    country: 'United States',
    countryCode: 'US',
    device: 'Desktop',
    os: 'macOS',
    referrer: 'Unknown source',
    referrerFaviconSrc: null,
    city: 'San Francisco',
    timeZone: 'America/Los_Angeles',
    ago: 60,
  },
  {
    link: 'example.org/go/jobs',
    country: 'Germany',
    countryCode: 'DE',
    device: 'Mobile',
    os: 'Android',
    route: 'Android rule',
    referrer: 'google.com',
    referrerFaviconSrc: googleIcon,
    city: 'Berlin',
    timeZone: 'Europe/Berlin',
    ago: 300,
  },
  {
    link: 'go.example.com/launch',
    country: 'Canada',
    countryCode: 'CA',
    device: 'Desktop',
    os: 'Windows',
    referrer: 'news.ycombinator.com',
    referrerFaviconSrc: hackerNewsIcon,
    city: 'Toronto',
    timeZone: 'America/Toronto',
    ago: 360,
  },
  {
    link: 'go.example.com/pricing',
    country: 'France',
    countryCode: 'FR',
    device: 'Tablet',
    os: 'iPadOS',
    referrer: 'Unknown source',
    referrerFaviconSrc: null,
    city: 'Paris',
    timeZone: 'Europe/Paris',
    ago: 540,
  },
  {
    link: 'go.example.com/docs',
    country: 'Brazil',
    countryCode: 'BR',
    device: 'Mobile',
    os: 'Android',
    referrer: 'google.com',
    referrerFaviconSrc: googleIcon,
    city: 'São Paulo',
    timeZone: 'America/Sao_Paulo',
    ago: 1440,
  },
  {
    link: 'example.org/go/beta',
    country: 'United Kingdom',
    countryCode: 'GB',
    device: 'Desktop',
    os: 'Linux',
    referrer: 'x.com',
    referrerFaviconSrc: xIcon,
    city: 'London',
    timeZone: 'Europe/London',
    ago: 2880,
  },
]
// Minutes before a fixed now, with a burst, a lull and a lone recent click, so the rhythm has all three.
const NOW = Date.UTC(2026, 0, 14, 12)
const rhythm = [
  31, 30.5, 30, 29, 28.7, 28.5, 27, 26.8, 25, 22, 21.5, 21.3, 19, 18, 17.8, 17.6, 17.5, 16, 9, 2,
].map((minutes) => NOW - minutes * 60_000)
const states = [
  { value: 'full', label: 'Many records' },
  { value: 'single', label: 'One record' },
  { value: 'unknown', label: 'Unknown values' },
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty' },
  { value: 'failed', label: 'Failed' },
] as const
const unknown = {
  link: 'go.example.com/resources/a-very-long-fictional-short-link',
  country: 'Unknown',
  countryCode: 'ZZ',
  device: 'An unrecognized device',
  os: '',
  referrer: 'a-very-long-referrer.example.com',
  referrerFaviconSrc: 'data:image/png;base64,broken',
  city: '',
  timeZone: '',
  ago: 1440,
}

// Fictional visits and bundled artwork exercise the same two-line rows at wide and narrow card widths.
export default function HomeRecentClicksPreview() {
  const [state, setState] = useState<(typeof states)[number]['value']>('full')
  const now = useNow()
  const records = state === 'single' ? clicks.slice(0, 1) : state === 'unknown' ? [unknown] : clicks
  const empty =
    state === 'loading' ? (
      <HomeRecentClicksSkeleton />
    ) : state === 'empty' ? (
      'No clicks in the last 90 days'
    ) : state === 'failed' ? (
      'Could not load the latest clicks'
    ) : undefined
  return (
    <div {...stylex.props(styles.root)}>
      <Text size="sm">Fictional observations with bundled site artwork.</Text>
      <SegmentedControl
        aria-label="Latest clicks preview state"
        options={states}
        value={state}
        onValueChange={setState}
        xstyle={styles.picker}
      />
      <div {...stylex.props(styles.cards)}>
        {[600, 280].map((width) => (
          <section
            key={width}
            aria-label={`${width}px latest clicks preview`}
            {...stylex.props(styles.width(width))}
          >
            <Text size="sm">{width}px</Text>
            <Card>
              <HomeRecentClicks
                label="Latest clicks"
                empty={empty}
                rhythm={
                  state === 'full' && <HomeClickRhythm times={rhythm} now={NOW} since="31 minutes ago" />
                }
              >
                {records.map(({ city, timeZone, ago, ...click }) => (
                  <HomeRecentClick
                    key={`${click.link} ${ago}`}
                    {...click}
                    time={
                      <HomeClickTime
                        at={now - ago * 60_000}
                        place={city ? `${city}, ${click.country}` : click.country}
                        timeZone={timeZone}
                      />
                    }
                  />
                ))}
              </HomeRecentClicks>
            </Card>
          </section>
        ))}
      </div>
    </div>
  )
}

const styles = stylex.create({
  root: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 },
  picker: { flexWrap: 'wrap', maxWidth: '100%' },
  cards: { display: 'flex', alignItems: 'start', gap: 24, flexWrap: 'wrap', minWidth: 0 },
  width: (width: number) => ({ width, maxWidth: '100%', minWidth: 0 }),
})
