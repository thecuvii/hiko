import * as stylex from '@stylexjs/stylex'
import type { ReactNode } from 'react'
import { CountryFlag } from '@/components/ui/country-flag'
import { DashboardShift } from '@/components/layout/dashboard-shift'
import { dashboardTiers } from '@/components/layout/dashboard-tiers.stylex'
import { Badge } from '@/components/ui/badge'
import { SiteIcon } from '@/components/ui/site-icon/site-icon'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { AnalyticsDimensionIcon } from '@/modules/analytics/blocks/analytics-dimension-icon'
import { LinkIdentityMeta } from '@/modules/links/blocks/link-identity-meta'
import { LinkIdentityTitle } from '@/modules/links/blocks/link-identity-title'
import { content, text } from '@/styles/tokens.stylex'
import { homeRecentClickLayout } from './home-recent-click-layout.stylex'

// One visit, set as Recent links sets a link: the site that sent it as the icon, the short link with its domain
// muted so the path that tells visits apart leads, and under it the source, then the country, the device and
// the system as marks named on hover, with a tag when a route rule rather than the default destination served it; how long
// ago ends the row. Where the card is wide, the source and its marks move up beside the link.
export function HomeRecentClick({
  link,
  country,
  countryCode = '',
  device,
  os,
  route,
  referrer,
  referrerFaviconSrc,
  time,
}: {
  // The short link as one label, such as "go.example.com/launch".
  link: string
  country: string
  countryCode?: string
  device: string
  os?: string
  // The route branch that served the visit, left out for the default destination.
  route?: string
  referrer: string
  referrerFaviconSrc: string | null
  time: ReactNode
}) {
  const cut = link.lastIndexOf('/') + 1
  // The device's silhouette and the system's mark, named together, so a Mac and an iPhone read apart.
  const platform = os ? `${os}, ${device}` : device
  return (
    <DashboardShift as="li" xstyle={homeRecentClickLayout.row}>
      <span {...stylex.props(homeRecentClickLayout.icon)}>
        <SiteIcon src={referrerFaviconSrc ?? undefined} />
      </span>
      <DashboardShift as="div" xstyle={homeRecentClickLayout.title}>
        <LinkIdentityTitle title={link}>
          <span {...stylex.props(styles.link)}>
            {cut > 0 && <span {...stylex.props(styles.part, styles.domain)}>{link.slice(0, cut)}</span>}
            <span {...stylex.props(styles.part)}>{link.slice(cut)}</span>
          </span>
        </LinkIdentityTitle>
      </DashboardShift>
      <DashboardShift as="div" xstyle={homeRecentClickLayout.meta}>
        <LinkIdentityMeta>
          <span title={referrer} {...stylex.props(styles.part, styles.referrer)}>
            {referrer}
          </span>
          <span title={country} {...stylex.props(styles.mark)}>
            <CountryFlag code={countryCode} xstyle={styles.flag} />
            <VisuallyHidden>{country}</VisuallyHidden>
          </span>
          <span title={platform} {...stylex.props(styles.mark, styles.platform)}>
            <AnalyticsDimensionIcon
              dimension="device"
              value={device}
              xstyle={[styles.glyph, styles.trim(trims[device.toLowerCase()] ?? 0)]}
            />
            {os && <AnalyticsDimensionIcon dimension="os" value={os} xstyle={styles.glyph} />}
            <VisuallyHidden>{platform}</VisuallyHidden>
          </span>
          {route && (
            <span {...stylex.props(styles.route)}>
              <Badge variant="code">{route}</Badge>
            </span>
          )}
        </LinkIdentityMeta>
      </DashboardShift>
      <DashboardShift xstyle={[homeRecentClickLayout.time, styles.time]}>{time}</DashboardShift>
    </DashboardShift>
  )
}

// A phone or tablet silhouette is narrower than its 14px frame, so it gives back the room beside it.
const trims: Record<string, number> = { mobile: -2, tablet: -1 }

const styles = stylex.create({
  link: { display: 'flex', minWidth: 0, fontWeight: 500, color: content.primary },
  part: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  // Gives way long before the path does, down to a few characters.
  domain: { flexShrink: 1000, minWidth: '5ch', fontWeight: 400, color: content.secondary },
  // The source gives way to the marks after it, which keep their size.
  referrer: { flexShrink: 1 },
  // In a compact card the rule steps aside rather than crowd the source out.
  route: { display: { default: 'flex', [dashboardTiers.compact]: 'none' }, flexShrink: 0 },
  mark: { display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 },
  // The device and its system read as one mark, their glyphs a couple of pixels apart.
  platform: { gap: 2 },
  trim: (right: number) => ({ marginRight: right }),
  // Drawn at the meta line's size rather than the 18px frame, so they read with its 12px text.
  glyph: { width: 14, height: 14, color: content.tertiary },
  // The emoji's colored field draws well inside its em, so it is set larger to stand as tall as the glyphs.
  flag: { width: 16, height: 14, fontSize: 16 },
  time: {
    fontSize: text.sm,
    color: content.tertiary,
    whiteSpace: 'nowrap',
    fontVariantNumeric: 'tabular-nums',
  },
})
