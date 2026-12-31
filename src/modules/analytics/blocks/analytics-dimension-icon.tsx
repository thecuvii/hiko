import type { StyleXStyles } from '@stylexjs/stylex'
import { AndroidIcon } from '@/components/icons/android-icon'
import { BrowserIcon } from '@/components/icons/browser-icon'
import { ChromeIcon } from '@/components/icons/chrome-icon'
import { CountryIcon } from '@/components/icons/country-icon'
import { DestinationArrowIcon } from '@/components/icons/destination-arrow-icon'
import { DeviceIcon } from '@/components/icons/device-icon'
import { ExternalLinkIcon } from '@/components/icons/external-link-icon'
import { GlobeIcon } from '@/components/icons/globe-icon'
import { IosIcon } from '@/components/icons/ios-icon'
import { LinuxIcon } from '@/components/icons/linux-icon'
import { LinksIcon } from '@/components/icons/links-icon'
import { LocationIcon } from '@/components/icons/location-icon'
import { OperatingSystemIcon } from '@/components/icons/operating-system-icon'
import { RouteIcon } from '@/components/icons/route-icon'
import { SearchIcon } from '@/components/icons/search-icon'
import { TagIcon } from '@/components/icons/tag-icon'
import { UtmTemplateIcon } from '@/components/icons/utm-template-icon'
import { WindowsIcon } from '@/components/icons/windows-icon'
import { CountryFlag } from '@/components/ui/country-flag'
import type { AnalyticsDimension } from '@/modules/analytics/analytics-dimensions'

const dimensionIcons = {
  linkId: LinksIcon,
  referrer: ExternalLinkIcon,
  continent: GlobeIcon,
  city: LocationIcon,
  destination: DestinationArrowIcon,
  browser: BrowserIcon,
  utmSource: ExternalLinkIcon,
  utmMedium: RouteIcon,
  utmCampaign: UtmTemplateIcon,
  utmTerm: SearchIcon,
  utmContent: TagIcon,
}

// Omit value for a dimension heading; country identities use codes, independently of their display labels.
export function AnalyticsDimensionIcon({
  dimension,
  value,
  xstyle,
}: {
  dimension: AnalyticsDimension | 'continent' | 'city' | 'destination'
  value?: string
  xstyle?: StyleXStyles
}) {
  if (dimension === 'country') {
    return value ? <CountryFlag code={value} xstyle={xstyle} /> : <CountryIcon xstyle={xstyle} />
  }
  const normalized = value?.trim().toLowerCase()
  if (dimension === 'device') {
    if (
      normalized === 'desktop' ||
      normalized === 'mobile' ||
      normalized === 'tablet' ||
      normalized === 'tv' ||
      normalized === 'smarttv'
    ) {
      return <DeviceIcon device={normalized === 'smarttv' ? 'tv' : normalized} xstyle={xstyle} />
    }
    return <DeviceIcon xstyle={xstyle} />
  }
  if (dimension === 'os') {
    return operatingSystemGlyph(normalized, xstyle)
  }
  const Icon = dimensionIcons[dimension]
  return <Icon xstyle={xstyle} />
}

// Each system as its maker's mark; Apple's systems share its logo, and the device tells them apart.
function operatingSystemGlyph(value: string | undefined, xstyle: StyleXStyles | undefined) {
  if (value?.startsWith('windows')) return <WindowsIcon xstyle={xstyle} />
  if (value && /linux|ubuntu|debian|fedora|centos|arch|mint|suse/.test(value)) {
    return <LinuxIcon xstyle={xstyle} />
  }
  switch (value) {
    case 'android':
      return <AndroidIcon xstyle={xstyle} />
    case 'ios':
    case 'ipados':
    case 'macos':
    case 'mac os':
      return <IosIcon xstyle={xstyle} />
    case 'chrome os':
    case 'chromium os':
      return <ChromeIcon xstyle={xstyle} />
    default:
      return <OperatingSystemIcon xstyle={xstyle} />
  }
}
