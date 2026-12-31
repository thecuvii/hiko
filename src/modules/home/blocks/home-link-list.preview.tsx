import { useState } from 'react'
import * as stylex from '@stylexjs/stylex'
import { Sparkline } from '@/components/charts/sparkline'
import { MoreLink } from '@/components/layout/more-link'
import { Card } from '@/components/ui/card'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { SiteIcon } from '@/components/ui/site-icon/site-icon'
import { UrlDisplay } from '@/components/ui/url-display/url-display'
import { Text } from '@/components/ui/text'
import linearIcon from '@/assets/site-icons/linear.svg?url'
import zolplayIcon from '@/assets/site-icons/zolplay.png?url'
import { weekChange } from '@/modules/analytics/week-change'
import { LinkClicksCount } from '@/modules/links/blocks/link-clicks-count'
import { DestinationUtmNote } from '@/modules/links/blocks/destination-utm-note'
import { LinkIdentity } from '@/modules/links/blocks/link-identity'
import { LinkIdentityCopy } from '@/modules/links/blocks/link-identity-copy'
import { LinkIdentityDestination } from '@/modules/links/blocks/link-identity-destination'
import { LinkIdentityMeta } from '@/modules/links/blocks/link-identity-meta'
import { LinkIdentityTitle } from '@/modules/links/blocks/link-identity-title'
import { destinationQueryRules } from '@/modules/links/destination-query-rules'
import { LinksTableShortLink } from '@/modules/links/blocks/links-table-short-link'
import { HomeCardFooter } from './home-card-footer'
import { HomeLinkList } from './home-link-list'
import { HomeLinkListItem } from './home-link-list-item'
import { HomeLinkListSkeleton } from './home-link-list-skeleton'
import { HomeLinkListTitle } from './home-link-list-title'
import { HomeLinkListTrend } from './home-link-list-trend'
import { HomeLinkListValue } from './home-link-list-value'
import { HomeMoverIdentity } from './home-mover-identity'
import { HomeMoverBar } from './home-mover-bar'

const states = [
  { value: 'full', label: 'Many links' },
  { value: 'sparse', label: 'One link' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
  { value: 'loading', label: 'Loading' },
] as const

const recent = [
  {
    domain: 'go.example.com',
    slug: 'pricing',
    destination: 'https://example.com/pricing',
    clicks: '0',
    daily: [0, 0, 0],
  },
  {
    domain: 'go.example.com',
    slug: 'launch',
    destination:
      'https://example.com/blog/introducing-the-new-dashboard?utm_source=newsletter&utm_medium=email&utm_campaign=launch',
    templates: ['Newsletter launch'],
    clicks: '1.3K',
    daily: [10, 30, 25, 60, 80, 70, 95, 120],
  },
  {
    domain: 'go.example.com',
    slug: 'docs',
    destination: 'https://docs.example.com',
    clicks: '902',
    daily: [40, 35, 42, 38, 44],
  },
  {
    domain: 'example.org/go',
    slug: 'jobs-and-careers-at-example',
    destination: 'https://example.org/careers',
    clicks: '88',
    daily: [2, 4, 3, 5, 2, 6],
  },
  { domain: 'go.example.com', slug: 'q4', destination: 'https://example.com/q4', clicks: '—', daily: null },
  {
    domain: 'go.example.com',
    slug: 'webinar',
    destination: 'https://example.com/events/autumn-webinar',
    clicks: '214',
    daily: [5, 8, 12, 30, 22, 18, 26],
  },
  {
    domain: 'go.example.com',
    slug: 'newsletter',
    destination: 'https://example.com/newsletter/october?utm_source=newsletter&utm_campaign=october-digest',
    clicks: '61',
    daily: [3, 2, 4, 6, 5, 8, 4],
  },
  {
    domain: 'example.org/go',
    slug: 'beta',
    destination: 'https://beta.example.org/signup',
    clicks: '17',
    daily: [0, 1, 0, 3, 2, 4, 1],
  },
]
const movers = [
  {
    label: 'go.example.com/launch',
    faviconSrc: zolplayIcon,
    daily: [3, 4, 2, 5, 4, 3, 6, 20, 48, 90, 130, 160, 210, 250, 260],
  },
  {
    label: 'go.example.com/jobs',
    faviconSrc: linearIcon,
    daily: [80, 70, 76, 64, 58, 61, 50, 40, 30, 24, 20, 14, 9, 6, 5],
  },
  {
    label: 'example.org/go/autumn-webinar-registration-and-replay',
    faviconSrc: null,
    daily: [6, 8, 7, 9, 12, 10, 14, 18, 22, 26, 25, 31, 28, 35, 30],
  },
  {
    label: 'go.example.com/pricing',
    faviconSrc: zolplayIcon,
    daily: [40, 44, 38, 42, 47, 39, 41, 30, 28, 33, 26, 29, 31, 27, 24],
  },
  {
    label: 'go.example.com/docs',
    faviconSrc: null,
    daily: [12, 14, 9, 11, 13, 10, 12, 14, 12, 13, 15, 12, 11, 13, 14],
  },
].map((link) => ({ ...link, ...weekChange(link.daily) }))
const moverGain = Math.max(0, ...movers.map((link) => link.change))
const moverLoss = Math.max(0, ...movers.map((link) => -link.change))

// Recent links and movers across every data state, each list in its own card.
export default function HomeLinkListPreview() {
  const [state, setState] = useState<(typeof states)[number]['value']>('full')
  return (
    <div {...stylex.props(styles.stack)}>
      <Text size="sm">Fictional link activity with bundled site artwork.</Text>
      <SegmentedControl
        aria-label="Link lists preview state"
        options={states}
        value={state}
        onValueChange={setState}
        xstyle={styles.picker}
      />
      <Card render={<section aria-label="Recent links" />} xstyle={styles.card}>
        {state === 'loading' ? (
          <HomeLinkListSkeleton variant="recent" label="Recent links" />
        ) : state === 'empty' ? (
          <Text size="sm">No links yet</Text>
        ) : state === 'error' ? (
          <Text size="sm">Could not load recent links. Try again.</Text>
        ) : (
          <HomeLinkList variant="recent" aria-label="Recent links">
            {(state === 'sparse' ? recent.slice(0, 1) : recent).map((link) => (
              <HomeLinkListItem key={link.slug}>
                <LinkIdentity icon={null} spaced>
                  <LinkIdentityTitle>
                    <LinksTableShortLink href={`#${link.slug}`} domain={link.domain}>
                      /{link.slug}
                    </LinksTableShortLink>
                    <LinkIdentityCopy
                      value={`https://${link.domain}/${link.slug}`}
                      label="Copy link"
                      reveal
                    />
                  </LinkIdentityTitle>
                  <LinkIdentityMeta quiet>
                    <LinkIdentityDestination icon={<SiteIcon size={16} />}>
                      <UrlDisplay
                        link
                        value={link.destination}
                        queryRules={destinationQueryRules}
                        renderQueryGroup={({ entries }) => (
                          <DestinationUtmNote entries={entries} templates={link.templates ?? []} />
                        )}
                      />
                    </LinkIdentityDestination>
                  </LinkIdentityMeta>
                </LinkIdentity>
                <HomeLinkListTrend>
                  {link.daily && (
                    <Sparkline
                      live
                      baseline
                      values={link.daily}
                      label={`Daily clicks for ${link.domain}/${link.slug}`}
                      tone={link.daily.some(Boolean) ? 'default' : 'muted'}
                    />
                  )}
                </HomeLinkListTrend>
                <HomeLinkListValue>
                  {link.daily ? <LinkClicksCount count={link.clicks} unit="clicks" /> : link.clicks}
                </HomeLinkListValue>
              </HomeLinkListItem>
            ))}
          </HomeLinkList>
        )}
      </Card>
      <Card render={<section aria-label="Movers" />}>
        {state === 'loading' ? (
          <HomeLinkListSkeleton variant="movers" label="Movers" />
        ) : state === 'empty' ? (
          <Text size="sm">No link reached 50 clicks in the 7 days to yesterday</Text>
        ) : state === 'error' ? (
          <Text size="sm">Could not load movers. Try again.</Text>
        ) : (
          <HomeLinkList variant="movers" aria-label="Movers">
            {(state === 'sparse'
              ? movers.slice(0, 1)
              : [...movers].sort((one, other) => other.change - one.change)
            ).map((link) => (
              <HomeLinkListItem key={link.label} variant="movers">
                <HomeMoverIdentity icon={<SiteIcon src={link.faviconSrc ?? undefined} size={20} />}>
                  <HomeLinkListTitle href={`#${link.label}`} title={link.label}>
                    {link.label}
                  </HomeLinkListTitle>
                </HomeMoverIdentity>
                <HomeMoverBar change={link.change} gain={moverGain} loss={moverLoss} />
              </HomeLinkListItem>
            ))}
          </HomeLinkList>
        )}
        {state === 'full' && (
          <HomeCardFooter>
            <MoreLink href="#movers">12 more</MoreLink>
          </HomeCardFooter>
        )}
      </Card>
    </div>
  )
}

const styles = stylex.create({
  stack: { display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 },
  picker: { flexWrap: 'wrap', maxWidth: '100%' },
  card: { containerType: 'inline-size', containerName: 'dashboard-body' },
})
